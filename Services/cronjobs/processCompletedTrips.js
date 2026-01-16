const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { processCompletedBookings } = require('./processCompletedBookings');

let isProcessing = false;

function getSuitableTariff(bookingCount, agencyTariffs) {
    let requiredCapacity;

    if (bookingCount >= 1 && bookingCount <= 4) {
        requiredCapacity = 4;
    } else if (bookingCount >= 5 && bookingCount <= 9) {
        requiredCapacity = 9;
    } else if (bookingCount >= 10 && bookingCount <= 14) {
        requiredCapacity = 14;
    } else if (bookingCount >= 15) {
        requiredCapacity = 22; // Assuming 22 is the '15+' tier
    } else {
        return null; // No passengers, no cost
    }

    // Find the tariff that matches the determined capacity bucket
    // Note: This assumes your `Tariffs` table has entries with `vehicle_capacity` of 4, 9, 14, and 22.
    return agencyTariffs.find(t => t.vehicle_capacity === requiredCapacity) || null;
}

const processTripCosting = async (prisma) => {
    console.log('Running cron job to process completed dispatches...');

    if (isProcessing) {
        console.log('A previous costing job is still running. Skipping this execution.');
        return;
    }

    isProcessing = true;

    try {
        // 1. Fetch all unbilled dispatches with related data in ONE query
        const dispatches = await prisma.dispatch.findMany({
            where: {
                status: 'COMPLETED',
                billing_status: false,
            },
            include: {
                bookings: true,
                trip: {
                    include: {
                        route: {
                            include: {
                                client: true
                            }
                        },
                    },
                },
            },
        });

        if (dispatches.length === 0) {
            console.log('No new completed dispatches to process.');
            return;
        }

        console.log(`Found ${dispatches.length} dispatches to process.`);

        // 2. Preload ALL tariffs once (instead of querying per dispatch)
        const agencyIds = [...new Set(dispatches.map(d => d.trip?.route?.agency_id).filter(Boolean))];
        const allTariffs = await prisma.tariffs.findMany({
            where: {
                agency_id: { in: agencyIds }
            },
            orderBy: { vehicle_capacity: 'asc' }
        });

        // 3. Group tariffs by agency for quick lookup
        const tariffsByAgency = allTariffs.reduce((acc, tariff) => {
            if (!acc[tariff.agency_id]) acc[tariff.agency_id] = [];
            acc[tariff.agency_id].push(tariff);
            return acc;
        }, {});

        // 4. Group dispatches by trip for efficient aggregation
        const dispatchesByTrip = dispatches.reduce((acc, dispatch) => {
            if (!acc[dispatch.trip_id]) acc[dispatch.trip_id] = [];
            acc[dispatch.trip_id].push(dispatch);
            return acc;
        }, {});

        // 5. Process dispatches with controlled concurrency
        const BATCH_SIZE = 10; // Process 10 dispatches concurrently
        const results = { success: 0, failed: 0, skipped: 0, processed: [] };

        for (let i = 0; i < dispatches.length; i += BATCH_SIZE) {
            const batch = dispatches.slice(i, i + BATCH_SIZE);
            
            const batchResults = await Promise.allSettled(
                batch.map(dispatch => processDispatch(
                    dispatch, 
                    tariffsByAgency, 
                    prisma,
                    results
                ))
            );

            // Log any rejections for debugging
            batchResults.forEach((result, index) => {
                if (result.status === 'rejected') {
                    console.error(`Batch item ${index} rejected:`, result.reason);
                }
            });
        }

        // 6. Update trips that are fully billed (batch operation)
        const fullyBilledTripIds = Object.entries(dispatchesByTrip)
            .filter(([tripId, tripDispatches]) => 
                tripDispatches.every(d => results.processed.includes(d.id))
            )
            .map(([tripId]) => tripId);

        if (fullyBilledTripIds.length > 0) {
            await updateCompletedTrips(fullyBilledTripIds, prisma);
        }

        console.log(`Costing Summary: ${results.success} success, ${results.failed} failed, ${results.skipped} skipped`);

    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error processing completed dispatches:', error);
    } finally {
        isProcessing = false;
        console.log('Dispatch costing job finished.');
    }
};

// Helper: Process individual dispatch with transaction
// Helper: Process individual dispatch with transaction
async function processDispatch(dispatch, tariffsByAgency, prisma, results) {
    try {
        console.log(`Processing Dispatch ID: ${dispatch.id}`);

        const bookingCount = dispatch.bookings.length;
        const agencyId = dispatch.trip?.route?.agency_id;

        if (bookingCount === 0) {
            console.warn(`No bookings found for Dispatch ${dispatch.id}. Billing as $0.`);
            await prisma.dispatch.update({
                where: { id: dispatch.id },
                data: {
                    total_trip_cost: 0,
                    cost_per_km: 0,
                    billing_status: true,
                    billing_notes: `Processed with 0 bookings.`
                },
            });
            results.processed.push(dispatch.id);
            results.success++;
            return;
        }

        // Find suitable tariff from preloaded data using the new bucket logic
        const agencyTariffs = tariffsByAgency[agencyId] || [];
        const suitableTariff = getSuitableTariff(bookingCount, agencyTariffs); // <-- UPDATED LOGIC

        if (!suitableTariff) {
            console.warn(`! No suitable tariff for Dispatch ${dispatch.id} (${bookingCount} bookings)`);
            
            await prisma.dispatch.update({
                where: { id: dispatch.id },
                data: { 
                    billing_status: false,
                    billing_notes: `No tariff bucket found for ${bookingCount} passengers`
                },
            });
            
            results.skipped++;
            return;
        }

        const calculatedTripLength = parseFloat(dispatch.trackedDistance || 0);
        const chargePerKM = parseFloat(suitableTariff.charge_per_km);
        const dispatchTotalCost = calculatedTripLength * chargePerKM;

        // Process bookings FIRST
        const bookingCalculation = await processCompletedBookings({
            dispatch_id: dispatch.id,
            trip_cost: dispatchTotalCost,
        });

        // Then update dispatch
        await prisma.dispatch.update({
            where: { id: dispatch.id },
            data: {
                total_trip_cost: dispatchTotalCost,
                cost_per_km: bookingCalculation?.cost_per_km || 0,
                billing_status: true,
                billing_notes: `Billed using ${suitableTariff.vehicle_capacity}-seater tariff.`
            },
        });

        console.log(`✓ Dispatch ${dispatch.id}: ${dispatchTotalCost.toFixed(2)} KES`);
        
        results.processed.push(dispatch.id);
        results.success++;

    } catch (error) {
        console.error(`✗ Failed to process dispatch ${dispatch.id}:`, error.message);
        SentryErrorLogging(error);
        results.failed++;
    }
}

// Helper: Update all completed trips in batch
async function updateCompletedTrips(tripIds, prisma) {
    console.log(`Updating ${tripIds.length} completed trips...`);

    try {
        // Get aggregated costs for all trips in one query
        const costAggregations = await prisma.dispatch.groupBy({
            by: ['trip_id'],
            where: { 
                trip_id: { in: tripIds },
                billing_status: true 
            },
            _sum: {
                total_trip_cost: true,
            },
        });

        // Batch update all trips
        const updateOperations = costAggregations.map(agg => 
            prisma.trip.update({
                where: { id: agg.trip_id },
                data: {
                    trip_cost: agg._sum.total_trip_cost || 0,
                    trip_status: 'COMPLETED',
                },
            })
        );

        await Promise.all(updateOperations);
        console.log(`✓ Updated ${costAggregations.length} trips to COMPLETED status`);

    } catch (error) {
        console.error('Error updating completed trips:', error);
        SentryErrorLogging(error);
    }
}

module.exports = { processTripCosting };
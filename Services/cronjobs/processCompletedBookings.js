const { PrismaClient } = require('@prisma/client');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { getDistanceAlongRoute, getDistanceBetweenPoints, calculateRouteDistance } = require('../utils/calculateBookingTripLength');
const prisma = new PrismaClient();
let isProcessing = false;

const processCompletedBookings = async ({ dispatch_id, trip_cost }) => {
    console.log('🔄 Starting process to calculate dispatch booking costs...');

    if (isProcessing) {
        console.log('⚠️ Process is already running. Skipping execution.');
        return { success: false, message: 'Process is already running.' };
    }

    isProcessing = true;
    let totalDistance = 0;
    let cost_per_km = 0;

    try {
        console.log(`🔍 Fetching bookings for dispatch_id: ${dispatch_id}...`);
        const bookings = await prisma.bookings.findMany({
            where: { 
                dispatch_id: dispatch_id,
                status: { not: "CANCELLED" }
            },
            orderBy: {
                boarded_at: 'asc'
            },
            include: { 
                stage: true,
                route: {
                    select: {
                        stages: {
                            select: {
                                coordinates: true

                            }
                        }
                    }
                }
            }
        });

        console.log(`📌 Found ${bookings.length} bookings for dispatch.`);

        if (!bookings.length) {
            console.log('❌ No bookings found under this dispatch.');
            return { success: false, message: 'No bookings found for the given dispatch.' };
        }

        // Create a list of all waypoints from bookings
        const allWaypoints = bookings
            // .filter(b => b.boarded_at && b.alighted_at) // Only include bookings with both points
            .reduce((points, booking) => {
                if (booking.boarded_at && booking.alighted_at) {
                    points.push(booking.boarded_at);
                    points.push(booking.alighted_at);
                }
                return points;
            }, []);

        console.log(`🗺️ Collected ${allWaypoints.length} waypoints from bookings`);

        for (const booking of bookings) {
            console.log(`📦 Processing booking ID: ${booking.id}...`);

            let distance_travelled =booking?.offBoardDistance - booking?.onBoardingDistance;            
            
            if ( booking.status === "NO_SHOW") {
                distance_travelled = booking?.stage?.distance_from_source;
                console.log(`📏 Using stage distance for NO_SHOW: ${distance_travelled} km`);
            }

            await prisma.bookings.update({ 
                where: { id: booking.id }, 
                data: { distance_travelled } 
            });

            totalDistance += distance_travelled;
            
        }

        console.log(`📊 Total distance for dispatch: ${totalDistance} km`);

        if (totalDistance === 0) {
            console.log(`❌ Error: Total distance is 0, cannot calculate cost per km.`);
            return { success: false, message: 'Total distance is 0, cannot calculate cost per km.' };
        }

        cost_per_km = trip_cost / totalDistance;
        console.log(`💰 Calculated cost per km: ${cost_per_km}`);

        let updated_bookings =  await prisma.bookings.findMany({
            where: { 
                dispatch_id: dispatch_id,
                status: { not: "CANCELLED" }
            }
        });

        for (const booking of updated_bookings) {
            let cost = cost_per_km * booking.distance_travelled; // Use the calculated distance
            console.log(`💲 Updating booking ${booking.id} with cost: ${cost}`);
            
            if (booking.status === 'NO_BOOKING' || booking.status === 'NO_SHOW') { 
                console.log(`💲 Updating booking status ${booking.status} with cost ${cost}`);
                await prisma.bookings.update({ 
                    where: { id: booking.id }, 
                    data: { cost } 
                });        
            } else {
                console.log(`💲 Updating booking status ${booking.status} to status ${'COMPLETED'} with cost ${cost}`);
                await prisma.bookings.update({ 
                    where: { id: booking.id }, 
                    data: { 
                        status: 'COMPLETED', 
                        cost 
                    } 
                });    
            }
        }

        console.log(`✅ All bookings successfully updated.`);
        return {
            success: true,
            cost_per_km: cost_per_km
        };
        
    } catch (error) {
        console.error('Error processing bookings:', error);
        SentryErrorLogging(error);
        return { success: false, message: error.message };
    } finally {
        isProcessing = false;
    }
};

module.exports = { processCompletedBookings };

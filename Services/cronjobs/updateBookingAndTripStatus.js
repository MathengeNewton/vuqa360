const { PrismaClient } = require('@prisma/client');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { processTripCosting } = require('./processCompletedTrips');

const prisma = new PrismaClient();
let isProcessing = false;

const processDispatchesAndTripStatus = async () => {
    console.log('Running cron job to process dispatches and update trip status');

    if (isProcessing) {
        console.log('****Skipping this execution****');
        return;
    }

    isProcessing = true;

    try {
        // Fetch dispatches marked as completed
        const completedDispatches = await prisma.dispatch.findMany({
            where: {
                status: 'COMPLETED',
            },
            include: {
                trip: {
                    include: {
                        dispatch: true, // Include all dispatches for this trip
                        bookings: true, // Include all bookings for this trip
                    },
                },
            },
        });

        if (!completedDispatches.length) return;

        for (const dispatch of completedDispatches) {
            const trip = dispatch.trip;

            // Check if all dispatches for this trip are completed or CANCELlED
            const allDispatchesProcessed = trip.dispatch.every(d => 
                d.status === 'COMPLETED' || d.status === 'CANCELlED'
            );

            // Find all bookings associated with the current dispatch
            const bookings = await prisma.bookings.findMany({
                where: {
                    trip_connections: { some: { dispatch_id: dispatch.id } },
                },
                include: {
                    user: true,
                    route: true,
                    stage: true,
                    trip_connections: true,
                },
            });

            // for (const booking of bookings) {

            //     // Update booking status based on current status
            //     const newStatus = booking.status === 'ONBOARD' ? 'COMPLETED' : 'NO_SHOW';
            //     await prisma.bookings.update({
            //         where: { id: booking.id },
            //         data: { status: newStatus },
            //     });
            // }

            // If all dispatches are processed, update the trip status to COMPLETED
            if (allDispatchesProcessed) {
                await prisma.trip.update({
                    where: { id: trip.id },
                    data: { trip_status: 'COMPLETED' },
                });

                // Call the second cron job to cost the completed trip
                await processTripCosting();
            }
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error processing dispatches and updating trip status:', error);
    } finally {
        isProcessing = false;
    }
};



module.exports = { processDispatchesAndTripStatus };

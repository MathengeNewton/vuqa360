const { PrismaClient } = require('@prisma/client');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const prisma = new PrismaClient();
const EAT_OFFSET = 3 * 60; // EAT is UTC+3, so 3 hours in minutes
const { v4: uuidv4 } = require('uuid');

const scheduleDispatchCreation = async () => {
    console.log('Running job to create dispatch records');
    
    try {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        today.setMinutes(today.getMinutes() + EAT_OFFSET);

        const endOfTomorrow = new Date(today);
        endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
        endOfTomorrow.setUTCHours(23, 59, 59, 999);
        endOfTomorrow.setMinutes(endOfTomorrow.getMinutes() + EAT_OFFSET);

        const trips = await prisma.trip.findMany({
            where: { trip_date: { gte: today, lte: endOfTomorrow } },
            include: { 
                route: { 
                    include: { 
                        default_vehicle: {
                            include: { default_driver: true } // Includes default driver for vehicle
                        }
                    } 
                } 
            },
        });

        for (const trip of trips) {
            const existingDispatch = await prisma.dispatch.findFirst({
                where: { trip_id: trip.id },
            });

            if (!existingDispatch) {
                const dispatch_code = `${uuidv4().slice(0, 1)}-${new Date().getTime()}`;

                const dispatchData = {
                    trip: { connect: { id: trip.id } },
                    dispatch_code:dispatch_code,
                    vehicle: trip.route.default_vehicle ? { connect: { id: trip.route?.default_vehicle?.id } } : undefined,
                    driver: trip.route.default_vehicle?.default_driver ? { connect: { id: trip.route?.default_vehicle?.default_driver?.id } } : undefined,
                    starting_millage: trip.trip_distance_covered || '0',
                    ending_millage: trip.trip_distance_covered || '0',
                    total_trip_cost: parseFloat(trip.trip_total_cost) || 0.0,
                    cost_per_km: parseFloat(trip.trip_cost_per_km) || 0.0,
                };

                await prisma.dispatch.create({
                    data: dispatchData,
                });

                // Log the dispatch creation

                await prisma.trip.update({
                    where: { id: trip.id },
                    data: { updated_at: new Date(), trip_status: 'DISPATCHED' },
                });

                console.log(`Created dispatch record for trip ${trip.id}.`);
            }else{
                await prisma.trip.update({
                    where: { id: trip.id },
                    data: { updated_at: new Date(), trip_status: 'DISPATCHED' },
                });
                console.log(`Dispatch for  ${trip.trip_code} already exists.`);
            }
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error processing trips:', error);
    }
};

module.exports = { scheduleDispatchCreation };

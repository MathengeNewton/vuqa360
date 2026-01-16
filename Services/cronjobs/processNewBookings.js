const { PrismaClient } = require('@prisma/client');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const prisma = new PrismaClient();
const EAT_OFFSET = 3 * 60; // EAT is UTC+3, so 3 hours in minutes

const processNewBookings = async () => {
    console.log('Running job to handle new bookings');

    try {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        today.setMinutes(today.getMinutes() + EAT_OFFSET);

        const endOfTomorrow = new Date(today);
        endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
        endOfTomorrow.setUTCHours(23, 59, 59, 999);
        endOfTomorrow.setMinutes(endOfTomorrow.getMinutes() + EAT_OFFSET);
        console.log("endOfTomorrow", endOfTomorrow);

        // Fetch all trips for today and tomorrow
        const trips = await prisma.trip.findMany({
            where: { trip_date: { gte: today, lte: endOfTomorrow } },
            include: { route: { include: { default_vehicle: true } } },
        });

        // Fetch all bookings for today and tomorrow
        const allBookings = await prisma.bookings.findMany({
            where: {
                status: 'NEW',
                is_dispatched: false,
                // trip_date: { gte: today, lte: endOfTomorrow },
            },
            include: { user: true, route: true, stage: true },
        });

        console.log("allBookings", allBookings)

        for (const trip of trips) {
            // Determine which bookings to connect based on trip_leg
            const relevantBookings = allBookings.filter((booking) => {
                const bookingSession = booking.session?.toLowerCase();
                const tripLeg = trip.trip_leg;

                if (bookingSession === 'morning' && tripLeg === 'INBOUND') {
                    return true;
                }

                if (bookingSession === 'evening' && tripLeg === 'OUTBOUND') {
                    return true;
                }

                if (bookingSession === 'security' && tripLeg === 'SINGLE') {
                    return true;
                }

                return false;
            });

            if (relevantBookings.length > 0) {
                const dispatch = await prisma.dispatch.findFirst({
                    where: {
                        trip_id: trip.id,
                        status: {
                            in: ['NEW', 'DISPATCHED'],
                        },
                    },
                });

                if (dispatch) {
                    await connectBookingsToTrip(prisma, relevantBookings, trip, dispatch);
                }
            }
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error handling new bookings:', error);
    }
};


// Helper function to connect bookings to a trip and dispatch
const connectBookingsToTrip = async (prisma, bookings, trip, dispatch) => {
   
    for (const booking of bookings) {
        const bookingDate = new Date(booking.trip_date);
        bookingDate.setUTCHours(0, 0, 0, 0);
        const existingConnection = await prisma.tripConnection.findFirst({
            where: {
                trip_id: trip.id,
                booking_id: booking.id,
            },
        });

        if (existingConnection && existingConnection.trip_date.setUTCHours(0,0,0,0) === bookingDate) {

            // Update the existing tripConnection with dispatch_id if it's missing
            if (!existingConnection.dispatch_id) {
                await prisma.tripConnection.update({
                    where: { id: existingConnection.id },
                    data: { dispatch_id: dispatch.id },
                });
                console.log(`Updated dispatch_id for TripConnection ${existingConnection.id} to ${dispatch.id}.`);
            }

            // Ensure booking status is set correctly
            await prisma.bookings.update({
                where: { id: booking.id },
                data: { is_dispatched: true, status: 'RESERVED', dispatch_id:dispatch.id },
            });
            console.log(`Booking ${booking.id} is already linked to trip ${trip.id}.`);
        
        } else {
            await prisma.bookings.update({
                where: { id: booking.id },
                data: { is_dispatched: true, status: 'RESERVED', dispatch_id:dispatch.id },
            });

            await prisma.tripConnection.create({
                data: {
                    trip: { connect: { id: trip.id } },
                    booking: { connect: { id: booking.id } },
                    trip_date:booking.trip_date,
                    dispatch:{
                        connect:{
                            id:dispatch.id,
                        }
                    },
                },
            });
            console.log(`Linked booking ${booking.id} to trip ${trip.id} with dispatch ${dispatch.id}.`);
        }
    }
};

module.exports = { processNewBookings };

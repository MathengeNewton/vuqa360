const { SentryErrorLogging } = require('../utils/exceptionHandler');
const timeZone = 'Africa/Nairobi';
const EAT_OFFSET = 3 * 60; // EAT is UTC+3, so 3 hours in minutes

const generateRandomString = (length) => {
    let result = '';
    const characters = '0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

const getTripStartTime = (routeType, tripLeg, tripDate) => {
    const startTime = new Date(tripDate);

    if (routeType === 'SECURITY' || (routeType === 'REGULAR' && tripLeg === 'INBOUND')) {
        startTime.setHours(4, 0, 0, 0); 
    } else if (routeType === 'REGULAR' && tripLeg === 'OUTBOUND') {
        startTime.setHours(16, 0, 0, 0);
    }

    return startTime;
};

const createTripsForNextDay = async (prisma) => {
    console.log('Running scheduled trip creation cron job.');

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    today.setMinutes(today.getMinutes() + EAT_OFFSET);

    const endOfTomorrow = new Date(today);
    endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
    endOfTomorrow.setUTCHours(23, 59, 59, 999);
    endOfTomorrow.setMinutes(endOfTomorrow.getMinutes() + EAT_OFFSET);

    try {
        const newBookings = await prisma.bookings.findMany({
            where: {
                status: 'NEW',
                is_dispatched: false,
                trip_date: { lte: endOfTomorrow },
            },
            include: { route: true, user: true, stage: true },
        });

        if (newBookings.length === 0) {
            console.log('No new bookings found.');
            return;
        }

        const bookingsByRoute = newBookings.reduce((acc, booking) => {
            const key = `${booking.route_id}_${booking.trip_date}`;
            if (!acc[key]) acc[key] = [];
            acc[key].push(booking);
            return acc;
        }, {});

        for (const [key, bookings] of Object.entries(bookingsByRoute)) {
            const [routeId, tripDateStr] = key.split('_');
            const routeType = bookings[0].route.route_type;
            const tripLegs = routeType === 'REGULAR' ? ['INBOUND', 'OUTBOUND'] : ['SINGLE'];

            for (const leg of tripLegs) {
                const tripDate = getTripStartTime(routeType, leg, new Date(tripDateStr));

                let trip = await prisma.trip.findFirst({
                    where: {
                      trip_date: tripDate,
                      route_id: routeId,
                      trip_leg: leg,
                      dispatch: {
                        every: {
                          OR: [
                            { status: 'NEW' },
                            { status: 'DISPATCHED' },
                          ]
                        },
                      },
                    },
                  });
                  

                if (!trip) {
                    console.log(`Creating new ${leg} trip for route ${routeId}.`);


                    trip = await prisma.trip.create({
                        data: {
                            trip_date: tripDate,
                            route: { connect: { id: routeId } },
                            trip_status: 'NEW',
                            trip_leg: leg,
                            created_at: new Date(),
                        },
                    });

                    console.log(`New trip created with ID ${trip.id} (${leg}) for route ${routeId}.`);
                }

            
            }
        }
    } catch (error) {
        console.error('Error processing bookings and trips:', error);
        SentryErrorLogging(error);
    }
};

module.exports = { createTripsForNextDay };

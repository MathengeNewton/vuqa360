const { SentryErrorLogging } = require('../utils/exceptionHandler');
const timeZone = 'Africa/Nairobi';
const EAT_OFFSET = 3 * 60;

const createOrAssignTrips = async (prisma, filters) => {
    console.log('Processing bookings and assigning trips...',filters);
    const { start_date, end_date, route_type, client } = filters;
    const effectiveStartDate = start_date;
    const effectiveEndDate = end_date ;
    
    const tripDateFilter = {};

    if (effectiveStartDate && effectiveEndDate) {
        tripDateFilter.gte = new Date(effectiveStartDate);
        tripDateFilter.lte = new Date(`${effectiveEndDate}T23:59:59.999+03:00`);
    } else if (effectiveStartDate) {
        tripDateFilter.gte = new Date(effectiveStartDate);
        tripDateFilter.lte = new Date(`${effectiveStartDate}T23:59:59.999+03:00`);
    }

    console.log("{tripDateFilter}:", tripDateFilter);

    const users = await prisma.User.findMany({
        where: {
            OR: [
                { agencyId: client },
                { agency: { parentAgencyId: client } }
            ]
        },
        select: { id: true }
    });

    const userIds = users.map(u => u.id);

    console.log(`Found ${userIds.length} users for client ${client} with route type ${route_type}.`);
    if (userIds.length === 0) {
        console.log('No users found for the specified client and route type.');
        return {
            status: "error",
            message: "No users found for the specified client and route type.",
        }
    }

    try {
        console.log("[Bookings FIlter]", route_type)
        
 
        const bookings = await prisma.bookings.findMany({
            where: {
                status: 'NEW',
                userId: { in: userIds },
              ...(Object.keys(tripDateFilter).length > 0 && { trip_date: tripDateFilter }),
              route: {
                    route_type: route_type
                }
            },
            include: {
              user: true,
              route: true
            }
          });
        
          console.log("[Bookings]", bookings);

        if (bookings.length === 0) {
            console.log('No new bookings are being found.');
            return {
                status: "success",
                message: "No new bookings found for the specified date and route type.",
                bookingsProcessed: 0,
            }
        }

        for (const booking of bookings) {
            const { route_id, trip_date, session } = booking;
            const route = booking.route;
            
            // Calculate start and end of the day in EAT (Africa/Nairobi)
            const tripDateObj = new Date(trip_date);
            const startOfDayUTC = new Date(Date.UTC(
                tripDateObj.getUTCFullYear(),
                tripDateObj.getUTCMonth(),
                tripDateObj.getUTCDate(),
                0, 0, 0, 0
            ));
            const endOfDayUTC = new Date(Date.UTC(
                tripDateObj.getUTCFullYear(),
                tripDateObj.getUTCMonth(),
                tripDateObj.getUTCDate(),
                23, 59, 59, 999
            ));
            const tripLeg = session === 'morning' || session === 'INBOUND'
                ? 'INBOUND'
                : session === 'evening' || session === 'OUTBOUND'
                    ? 'OUTBOUND'
                    : session === 'security' || session === 'SECURITY'
                        ? route.session
                        : "SINGLE";

            const tripWhere = {
                trip_date: {
                    gte: startOfDayUTC,
                    lte: endOfDayUTC
                },
                route_id: route_id,
                trip_status: { in: ['NEW', 'PENDING_DISPATCH', 'DISPATCHED'] },
            };
            
            if (tripLeg) tripWhere.trip_leg = tripLeg;

            let trip = await prisma.trip.findFirst({
                where: tripWhere,
                include: { dispatch: true }
            });

            console.log("[Trip]:", trip || "NO TRIP FOUND");


            if (!trip) {
                console.log(`Creating a new ${tripLeg} trip for route ${route_id} on ${trip_date}.`);
                trip = await prisma.trip.create({
                    data: {
                        trip_date,
                        route: { connect: { id: route_id } },
                        trip_status: 'NEW',
                        trip_leg: tripLeg || session,
                        created_at: new Date(),
                    },
                    include: { dispatch: true }
                });
            } else {
                console.log(`Finding an existing ${tripLeg} trip for route ${route_id} on ${trip_date}.`);
            }

            let dispatch = trip.dispatch.length > 0 ? trip.dispatch[0] : null;

            if (!dispatch) {
                console.log(`Creating a new dispatch for trip ${trip.id}.`);
                dispatch = await prisma.dispatch.create({
                    data: {
                        trip: { connect: { id: trip.id } },
                        status: 'NEW',
                        created_at: new Date(),
                    },
                });
            } else {
                console.log(`Finding an existing dispatch for trip ${trip.id}.`);
            }

            // Update booking status only if newly assigned
            await prisma.bookings.update({
                where: { id: booking.id },
                data: {
                    status: 'RESERVED',
                    is_dispatched: true,
                    dispatch_id: dispatch.id,
                    updated_at: new Date(),
                }
            });
            console.log(`Updating booking ${booking.id} as RESERVED and dispatched.`);
        }

        return {
            status: "success",
            bookingsProcessed: bookings.length,
            tripsCreatedOrUpdated: bookings.length
        }
    } catch (error) {
        console.error('Encountering an error while processing bookings and trips:', error);
        SentryErrorLogging(error);
    }
};

module.exports = { createOrAssignTrips };
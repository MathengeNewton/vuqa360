function generateTripCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function createBooking({
    prisma,
    userId,
    routeId,
    stageId,
    tripDates,
}) {
    try {
        const now = new Date();
        const nowInEAT = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Nairobi" }));
        const currentHour = nowInEAT.getHours();
        const currentMinute = nowInEAT.getMinutes();

        // Fetch route early to check route_type
        const route = await prisma.Route.findUnique({
            where: { id: routeId },
            include: {
                stages: {
                    where: { id: stageId },
                    select: { id: true, name: true },
                },
            },
        });

        console.log(`[createBooking] Route lookup:`, route);

        console.log(`[createBooking] Start: userId=${userId}, routeId=${routeId}, stageId=${stageId}, tripDates=${JSON.stringify(tripDates)}`);

        if (!route || route.status !== "ACTIVE") {
            console.warn(`[createBooking] Route is inactive or not found: routeId=${routeId}`);
            return { success: false, message: "Route is inactive or not found." };
        }

        // Restrict REGULAR bookings to 00:00 - 18:00 EAT
        if (
            route.route_type !== "SECURITY" &&
            (currentHour < 6 || currentHour > 18 || (currentHour === 18 && currentMinute > 0))
        ) {
            return {
                success: false,
                message: "Bookings are only allowed between 06:00 and 18:00 Kenyan time (EAT). Please try again during booking hours.",
            };
        }

        console.log(`[createBooking] Route lookup:`, route);

        if (!route || route.status !== "ACTIVE") {
            console.warn(`[createBooking] Route is inactive or not found: routeId=${routeId}`);
            return { success: false, message: "Route is inactive or not found." };
        }

        const stage = await prisma.Stage.findUnique({
            where: { id: stageId },
        });

        console.log(`[createBooking] Stage lookup:`, stage);

        if (!stage) {
            console.warn(`[createBooking] Stage not found or is inactive: stageId=${stageId}`);
            return { success: false, message: "Stage not found or is inactive." };
        }

        const bookingUser = await prisma.User.findUnique({
            where: { id: userId },
        });

        console.log(`[createBooking] User lookup:`, bookingUser);

        if (!bookingUser) {
            console.warn(`[createBooking] User not found: userId=${userId}`);
            return { success: false, message: "User not found." };
        }

        if (
            bookingUser.contract_expiry &&
            new Date(bookingUser.contract_expiry) < new Date()
        ) {
            console.warn(`[createBooking] User contract expired: userId=${userId}`);
            return { success: false, message: "User contract expired." };
        }

        const uniqueDates = Array.from(new Set(tripDates.map(date => date)));

        console.log(`[uniqueDates] Formatted trip dates:`, uniqueDates);

        const convertedDates = uniqueDates.map(dateStr => {
            const utcDate = new Date(dateStr);
            const nairobiDate = new Date(utcDate.toLocaleString("en-US", { timeZone: "Africa/Nairobi" }));
            return nairobiDate;
        });

        const formattedDates = convertedDates;

        console.log(`[createBooking] Formatted trip dates:`, formattedDates);

        // Check existing bookings for all dates at once, get route and type
        const existingBookings = await prisma.bookings.findMany({
            where: {
                userId,
                trip_date: { in: formattedDates },
                status: { not: "CANCELLED" },
            },
            select: {
                trip_date: true,
                route_id: true,
                route: { select: { route_type: true } },
            },
        });

        // Map: date string => array of bookings for that date
        const bookingsByDate = {};
        for (const booking of existingBookings) {
            const dateStr = booking.trip_date.toISOString().split("T")[0];
            if (!bookingsByDate[dateStr]) bookingsByDate[dateStr] = [];
            bookingsByDate[dateStr].push(booking);
        }

        // For reporting
        const existingDates = Object.keys(bookingsByDate);

        console.log(`[createBooking] Existing bookings for user:`, bookingsByDate);

        let createdCount = 0;
        let createdDates = [];
        let rejectedDates = [];

        const todayNairobi = new Date(now.toLocaleString("en-US", { timeZone: "Africa/Nairobi" })).toISOString().split("T")[0];

        for (let savedDate of formattedDates) {
            const dateStr = savedDate.toISOString().split("T")[0];
            let tripCode = generateTripCode();
            let secondTripCode = generateTripCode();
            console.log(`[createBooking] Processing date: ${dateStr}`);

            // Restrict same-day bookings for REGULAR routes
            if (route.route_type === "REGULAR" && dateStr === todayNairobi) {
                console.info(`[createBooking] Same-day booking not allowed for REGULAR route: ${dateStr}`);
                rejectedDates.push(dateStr);
                continue;
            }

            if (route.route_type === "REGULAR") {
                // Only block if user already has a REGULAR booking for this route and date
                const hasRegularBookingForRoute = (bookingsByDate[dateStr] || []).some(
                    b => b.route_id === routeId && b.route && b.route.route_type === "REGULAR"
                );
                if (hasRegularBookingForRoute) {
                    console.info(`[createBooking] REGULAR booking already exists for this route and date: ${dateStr}`);
                    continue;
                }

                console.log(`[createBooking] Creating REGULAR INBOUND booking for date: ${dateStr}`);
                await prisma.bookings.create({
                    data: {
                        user: { connect: { id: userId } },
                        route: { connect: { id: routeId } },
                        stage: { connect: { id: stageId } },
                        status: "NEW",
                        session: "INBOUND",
                        trip_code: tripCode,
                        trip_date: savedDate,
                    },
                });

                console.log(`[createBooking] Creating REGULAR OUTBOUND booking for date: ${dateStr}`);
                await prisma.bookings.create({
                    data: {
                        user: { connect: { id: userId } },
                        route: { connect: { id: routeId } },
                        stage: { connect: { id: stageId } },
                        status: "NEW",
                        session: "OUTBOUND",
                        trip_code: secondTripCode,
                        trip_date: savedDate,
                    },
                });
            } else {
                if (bookingUser.account_type !== "SECURITY") {
                    console.info(`[createBooking] User is not SECURITY for non-REGULAR route, skipping date: ${dateStr}`);
                    continue;
                }

                const existingSecurityBooking = await prisma.bookings.findFirst({
                    where: {
                        userId,
                        route_id:routeId,
                        trip_date: savedDate,
                        status: { not: "CANCELLED" }
                    },
                });
                
                if (existingSecurityBooking) {
                    console.info(`[createBooking] Security booking already exists for date: ${dateStr}`);
                    continue;
                }

                let routeObj = await prisma.route.findUnique({
                    where: { id: routeId }
                });

                console.log(`[createBooking] Creating SECURITY booking for date: ${dateStr}`);
                await prisma.bookings.create({
                    data: {
                        user: { connect: { id: userId } },
                        route: { connect: { id: routeId } },
                        stage: { connect: { id: stageId } },
                        status: "NEW",
                        session: routeObj.session || "security",
                        trip_date: savedDate,
                        trip_code: tripCode,
                    },
                });
            }

            createdCount++;
            createdDates.push(dateStr);
        }

        let message = `${createdCount} booking(s) created.`;

        if (existingDates.length > 0) {
            message += ` Bookings already exist for: ${existingDates.join(", ")}.`;
        }
        if (existingDates.length === 0 &&rejectedDates.length > 0) {
            message += ` Booking window elapsed: ${rejectedDates.join(", ")}`;
        }
       

        console.log(`[createBooking] Result:`, {
            success: createdCount > 0,
            message,
            createdDates,
            rejectedDates,
            existingDates,
        });

        return {
            success: createdCount > 0,
            message,
            createdDates,
            rejectedDates,
            existingDates,
        };
    } catch (error) {
        console.error(`[createBooking] Error:`, error);
        return { success: false, message: error.message };
    }
}


async function createNoBookingRecord({
    prisma,
    dispatch_id,
    trip_id,
    userId,
    routeId,
    session,
    boarded_at,
    trip_date,
    stage_id,
    onBoardingDistance
}){
    try{

        let booking = await prisma.bookings.create({
            data: {
                user: { connect: { id: userId } },
                route: { connect: { id: routeId } },
                dispatch:{ connect: { id: dispatch_id } },
                is_dispatched:true,
                onBoardingDistance: parseFloat(onBoardingDistance),
                status: 'NO_BOOKING',
                session: session,
                trip_date:trip_date,
                boarded_at,
                stage: stage_id ? { connect: { id: stage_id } } : undefined
            }
        });

        if(!booking){
            throw {
                details: "Unable to create booking"
            }
        }

        await prisma.tripConnection.create({
            data: {
                trip: { connect: { id: trip_id } },
                booking: { connect: { id: booking.id } },
                trip_date:booking.trip_date,
                dispatch:{
                    connect:{
                        id:dispatch_id,
                    }
                },
            },
        });
        return { success: true };
        
    }catch (error) {
        console.error(error);
        throw error;
    }
}


module.exports = { createBooking, createNoBookingRecord };

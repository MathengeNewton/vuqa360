
/**
 * Fetch bookings with all filters, includes, and logging.
 * @param {object} prisma - Prisma client instance
 * @param {object} filters - All filters (clientId, routeId, startDate, endDate, session, status, routeType, searchQuery, sortBy, sortOrder)
 * @param {object} logger - Logger (e.g., console)
 * @returns {Promise<Array>} - Formatted bookings
 */


const capitalizeFirstLetter = (word) => {
if (!word) return ''; // Handle empty strings
return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
};

async function getFilteredBookings(prisma, filters, logger = console) {
    logger.log('[getFilteredBookings] Filters:', filters);
    const {
        clientId,
        routeId,
        startDate,
        endDate,
        session,
        status,
        routeType,
        searchQuery,
        sortBy = 'trip_date',
        sortOrder = 'desc',
    } = filters;

    // Compute effective date range
    let effectiveStartDate = startDate;
    let effectiveEndDate = endDate;
    if (!startDate && !endDate) {
        const now = new Date();
        effectiveStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        effectiveEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    }
    
    logger.log('[getFilteredBookings] Effective date range:', effectiveStartDate, effectiveEndDate);

    // Build where clause
    const where = {};
    if (status) {
        where.status = status;
    }
    if (clientId) {
        where.route = { agency_id: clientId };
    }
    if (routeId) {
        where.route_id = routeId;
    }
    if (effectiveStartDate && effectiveEndDate) {
        where.trip_date = {
            gte: new Date(effectiveStartDate),
            lte: new Date(effectiveEndDate)
        };
    }
    if (session) {
        where.session = session;
    }

    if (routeType) {
        where.route = {
            route_type: routeType
        };
    }

    if (searchQuery) {
        where.OR = [
            { user: { username: { contains: searchQuery, mode: 'insensitive' } } },
            { user: { email: { contains: searchQuery, mode: 'insensitive' } } },
            { code: { contains: searchQuery, mode: 'insensitive' } }
        ];
    }
    logger.log('[getFilteredBookings] Prisma where clause:', JSON.stringify(where, null, 2));

    // Build orderBy clause
    const orderBy = { [sortBy]: sortOrder };
    logger.log('[getFilteredBookings] orderBy:', orderBy);

    where.NOT = [
        { cost: null }
    ];
    logger.log('[getFilteredBookings] Prisma where clause:', JSON.stringify(where, null, 2));

    // Fetch bookings
    const bookings = await prisma.bookings.findMany({
        where,
        orderBy,
        include: {
            user: true,
            route: {
                include: {
                    stages: true,
                    client: true
                }
            },
            stage: true
        }
    });
    logger.log(`[getFilteredBookings] Bookings found: ${bookings.length}`);

    // Format the data to match the table structure
    const formattedBookings = bookings.map(booking => ({
        booking_code: `BK${String(booking.code).padStart(6, '0')}`,
        passengerName: booking.user.username,
        id: booking.id,
        tripDate: booking.trip_date,
        agency: booking.route?.client?.name || 'N/A',
        route_code: booking.route?.route_code || 'N/A',
        route_name: booking.route?.start_point + ' - ' + booking.route?.end_point || 'N/A',
        session: booking.session || 'N/A',
        stage: booking.stage?.name || 'N/A',
        status: capitalizeFirstLetter(booking.status),
        // Defensive: always return a valid cost
        cost: typeof booking.cost === 'number' && !isNaN(booking.cost) ? booking.cost : 0
    }));
    logger.log(`[getFilteredBookings] Formatted bookings: ${formattedBookings.length}`);
    return formattedBookings;
}

/**
 * Fetch route statistics (breakdown) using the same filter logic as bookings.
 * @param {object} prisma - Prisma client instance
 * @param {object} filters - All filters (clientId, routeId, startDate, endDate, session, status, routeType)
 * @param {object} logger - Logger (e.g., console)
 * @returns {Promise<Array>} - Route breakdown array
 */
async function getRouteStatistics(prisma, filters, logger = console) {
    logger.log('[getRouteStatistics] Filters:', filters);
    const {
        clientId,
        routeId,
        startDate,
        endDate,
        session,
        status,
        routeType,
    } = filters;

    // Compute effective date range
    let effectiveStartDate = startDate;
    let effectiveEndDate = endDate;
    if (!startDate && !endDate) {
        const now = new Date();
        // Default: today and tomorrow
        effectiveStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        effectiveEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    }
    logger.log('[getRouteStatistics] Effective date range:', effectiveStartDate, effectiveEndDate);

    // Build bookings filter for route breakdown
    let filterSession = session === 'MORNING' ? 'INBOUND' : session === 'EVENING' ? 'OUTBOUND' : 'SECURITY';
    const bookingsWhere = {
        ...(status ? { status } : {}),
        ...(effectiveStartDate && effectiveEndDate ? { trip_date: { gte: new Date(effectiveStartDate), lte: new Date(effectiveEndDate) } } : {}),
        ...(session && { session: filterSession }),
        ...(routeType && { route_type: routeType })
    };
    logger.log('[getRouteStatistics] Bookings where:', JSON.stringify(bookingsWhere, null, 2));

    // Build route filter
    const routeWhere = {
        ...(clientId && { agency_id: clientId }),
        ...(routeId && { id: routeId })
    };
    logger.log('[getRouteStatistics] Route where:', JSON.stringify(routeWhere, null, 2));

    // Query DB
    const routeStatistics = await prisma.route.findMany({
        where: routeWhere,
        select: {
            id: true,
            route_code: true,
            start_point: true,
            end_point: true,
            bookings: {
                where: bookingsWhere,
                select: {
                    status: true
                }
            }
        }
    });
    logger.log(`[getRouteStatistics] Routes found: ${routeStatistics.length}`);
    // Process stats
    let overallTotals = {
        total: 0,
        reserved: 0,
        confirmed: 0,
        onboard: 0,
        completed: 0,
        no_show: 0,
        no_booking: 0,
        cancelled: 0
    };
    const routeBreakdown = routeStatistics.map(route => {
        const bookings = route.bookings || [];
        const reserved = bookings.filter(b => b.status === 'RESERVED').length;
        const confirmed = bookings.filter(b => b.status === 'CONFIRMED').length;
        const onboard = bookings.filter(b => b.status === 'ONBOARD').length;
        const completed = bookings.filter(b => b.status === 'COMPLETED').length;
        const no_show = bookings.filter(b => b.status === 'NO_SHOW').length;
        const no_booking = bookings.filter(b => b.status === 'NO_BOOKING').length;
        const cancelled = bookings.filter(b => b.status === 'CANCELLED').length;
        const total = bookings.length;
        // Aggregate to overall totals
        overallTotals.total += total;
        overallTotals.reserved += reserved;
        overallTotals.confirmed += confirmed;
        overallTotals.onboard += onboard;
        overallTotals.completed += completed;
        overallTotals.no_show += no_show;
        overallTotals.no_booking += no_booking;
        overallTotals.cancelled += cancelled;
        return {
            route_code: route.route_code,
            route_name: `${route.start_point} - ${route.end_point}`,
            reserved,
            confirmed,
            onboard,
            completed,
            no_show,
            no_booking,
            cancelled,
            total: total.toLocaleString(),
            summary: {
                total,
                reserved,
                confirmed,
                onboard,
                completed,
                no_show,
                no_booking,
                cancelled
            }
        };
    });
    logger.log(`[getRouteStatistics] Route breakdown processed: ${routeBreakdown.length}`);
    logger.log(`[getRouteStatistics] Overall totals:`, overallTotals);
    return { routeBreakdown, overallTotals };

}

module.exports = { getFilteredBookings, getRouteStatistics };


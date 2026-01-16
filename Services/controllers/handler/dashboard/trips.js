const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getFilteredTrips = async (req, res) => {
    try {
        const { 
            clientId, 
            routeId, 
            startDate, 
            endDate, 
            session,
            routeType,
            searchQuery 
        } = req.query;

        // Build filter conditions
        const whereClause = {
            AND: []
        };

        if (clientId) {
            whereClause.AND.push({ clientId: parseInt(clientId) });
        }

        if (routeId) {
            whereClause.AND.push({ routeId: parseInt(routeId) });
        }

        if (startDate && endDate) {
            whereClause.AND.push({
                tripDate: {
                    gte: new Date(startDate),
                    lte: new Date(endDate)
                }
            });
        }

        if (session) {
            whereClause.AND.push({ session });
        }

        if (routeType) {
            whereClause.AND.push({ routeType });
        }

        if (searchQuery) {
            whereClause.AND.push({
                OR: [
                    { tripCode: { contains: searchQuery, mode: 'insensitive' } },
                    { route: { name: { contains: searchQuery, mode: 'insensitive' } } },
                    { client: { name: { contains: searchQuery, mode: 'insensitive' } } }
                ]
            });
        }

        // Get trips with related data
        const trips = await prisma.trip.findMany({
            where: whereClause.AND.length > 0 ? whereClause : {},
            include: {
                route: true,
                client: true,
                bookings: {
                    select: {
                        id: true,
                        status: true,
                        amount: true
                    }
                }
            }
        });

        // Calculate statistics
        const statistics = {
            totalTrips: trips.length,
            totalCost: trips.reduce((acc, trip) => 
                acc + trip.bookings.reduce((sum, booking) => sum + (booking.amount || 0), 0), 0),
            reservations: {
                total: trips.reduce((acc, trip) => acc + trip.bookings.length, 0),
                new: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'NEW').length, 0),
                reserved: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'RESERVED').length, 0),
                onboard: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'ONBOARD').length, 0),
                completed: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'COMPLETED').length, 0),
                noShow: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'NO_SHOW').length, 0),
                noCode: trips.reduce((acc, trip) => 
                    acc + trip.bookings.filter(b => b.status === 'NO_CODE').length, 0)
            }
        };

        res.status(200).json({
            success: true,
            data: {
                trips,
                statistics
            }
        });

    } catch (error) {
        console.error('Error fetching filtered trips:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch trips data',
            error: error.message
        });
    }
};

module.exports = {
    getFilteredTrips
};

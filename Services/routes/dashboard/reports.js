const { ReportsHandler } = require('../../controllers/handler/reports/index');
const { fetchTripsReportsSchema, fetchDriverTripsReportSchema, fetchAdminPassengerSpendingReportsSchema, fetchRouteBookingReportsSchema, fetchPassengerSpendingReportsSchema } = require('../schema/reports/trips');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function ReportsRoutes(fastify, options, done) {
    const reportsHandler = new ReportsHandler();

    const tripReportsFunction = {
        schema: fetchTripsReportsSchema,
        preHandler: verifyAdmin,
        handler: reportsHandler.getFilteredTripReports
    };

    const routeBookingsReportsFunction = {
        schema: fetchRouteBookingReportsSchema,
        preHandler: verifyAdmin,
        handler: reportsHandler.getRouteBookingsReport
    };

    const passengerSpendingReportsFunction = {
        schema: fetchPassengerSpendingReportsSchema,
        preHandler: verifyAdmin,
        handler: reportsHandler.getPassengerSpendingReport
    }

    const adminPassengerSpendingReportsFunction = {
        schema: fetchAdminPassengerSpendingReportsSchema,
        preHandler: verifyAdmin,
        handler: reportsHandler.getAdminPassengerSpendingReport

    }

    const driverTripsReportsFunction = {
        schema: fetchDriverTripsReportSchema,
        preHandler: verifyAdmin,
        handler: reportsHandler.getDriverTripsReport
    }

    fastify.post('/trips', tripReportsFunction);
    fastify.post('/driver-trips', driverTripsReportsFunction);
    fastify.post('/route-bookings', routeBookingsReportsFunction);
    fastify.post('/passenger-spending', passengerSpendingReportsFunction);
    fastify.post('/passenger-spending-admin', adminPassengerSpendingReportsFunction);

    done();
}

module.exports = ReportsRoutes;

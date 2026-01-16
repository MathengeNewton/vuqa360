const { verifyAdmin } = require('../../utils/tokenAuthentication');
const { metricsSchema, analyticsSchema, capAccountReviewsSchema, revenueByMonthSchema } = require('../../controllers/schema/capAdmin');
const { reviewSchema } = require('../../validation/schemas/reviewSchema');
const CapAdminDashboardHandler = require('../../controllers/handler/capAdmin');

function capAdminRoutes(fastify, options, done) {
    const handler = new CapAdminDashboardHandler();

    const metricsFunction = {
        schema: { querystring: metricsSchema },
        preHandler: verifyAdmin,
        handler: handler.getMetrics
    };

    const tripMetricsFunction = {
        schema: { querystring: metricsSchema },
        preHandler: verifyAdmin,
        handler: handler.getTripMetrics
    };

    const analyticsFunction = {
        schema: { querystring: analyticsSchema },
        preHandler: verifyAdmin,
        handler: handler.getAnalytics
    };

    const revenueByMonthFunction = {
        schema: { querystring: revenueByMonthSchema },
        preHandler: verifyAdmin,
        handler: handler.getRevenueByMonth
    };

    const reviewsFunction = {
        schema: { querystring: capAccountReviewsSchema },
        preHandler: verifyAdmin,
        handler: handler.getReviews
    };

    fastify.get('/capadmin/metrics', metricsFunction);
    fastify.get('/capadmin/trip-metrics', tripMetricsFunction);
    fastify.get('/capadmin/revenue-by-month', revenueByMonthFunction);
    fastify.get('/capadmin/analytics', analyticsFunction);
    fastify.get('/capadmin/reviews', reviewsFunction);

    done();
}

module.exports = capAdminRoutes;

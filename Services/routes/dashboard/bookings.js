const { BookingsHandler } = require('../../controllers/handler/bookings/index');
const { 
    fetchBookingsSchema,
    fetchBookingByIdSchema,
    fetchDashboardBookingsResourcesSchema,
    placeBookingSchemaSchema
} = require('../schema/bookings/index');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function bookingRoutes(fastify, options, done) {
    const bookingsHandler = new BookingsHandler();

    const fetchAllBookings = {
        schema: fetchBookingsSchema,
        preHandler: verifyAdmin,
        handler: bookingsHandler.readBookings
    };

    const fetchOtherBookings = {
        schema: fetchBookingsSchema,
        preHandler: verifyAdmin,
        handler: bookingsHandler.readOtherBookings
    };

    const fetchBookingResources = {
        schema: fetchDashboardBookingsResourcesSchema,
        preHandler: verifyAdmin,
        handler: bookingsHandler.fetchCreateBookingsResource
    }

    const fetchBookingById = {
        schema: fetchBookingByIdSchema,
        preHandler: verifyAdmin,
        handler: bookingsHandler.readBookingById
    };

    const placePassengerBooking = {
        schema: placeBookingSchemaSchema,
        preHandler: verifyAdmin,
        handler: bookingsHandler.placePassengerBooking
    };

    fastify.get('/', fetchAllBookings);
    fastify.get('/other', fetchOtherBookings);
    fastify.get('/resources', fetchBookingResources);
    fastify.get('/:id', fetchBookingById);
    fastify.post('/place', placePassengerBooking);

    done();
}

module.exports = bookingRoutes;

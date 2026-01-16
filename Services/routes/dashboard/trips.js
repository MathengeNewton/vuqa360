const { TripHandler } = require('../../controllers/handler/trips/index');
const { 
    readDispatchSchema,
    updateTripSchema,
    readTripDetailsSchema,
    readTripsSchema,
    readTripBookingsSchema,
    readTripRouteSchema,
    readTripDispatchSchema,
    readTripDispatchPoolSchema,
    readUnallocatedResourcesSchema,
    updateDispatchSchema,
    updateDispatchDetailsSchema,
    readAllDispatchRecordsSchema,
    readAllUnassignedTripBookingsSchema,
    confirmDispatchSchema,
    resendNotificationsSchema,
    recoverDispatchSchema,
    runCreateTripsFunctionSchema,
    processTripSchema,
    readLiveDispatchSchema
} = require('../schema/trips/');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function tripRoutes(fastify, options, done) {
    const tripHandler = new TripHandler();
    const modifyTrip = {
        schema: updateTripSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.updateTrip
    };

    const readAllTrips = {
        schema: readTripsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.readTrips
    };

    const readTripDetails = {
        schema: readTripDetailsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.readTrip
    }

    const readTripBookings = {
        schema: readTripBookingsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.readTripBookings
    }

    const readTripRoute = {
        schema: readTripRouteSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.readTripRouteDetails
    }

    const readTripDispatchRecords = {
        schema: readTripDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.fetchDispatchRecords
    }

    const readAllDispatchRecords = {
        schema: readAllDispatchRecordsSchema,
        preHandler:verifyAdmin,
        handler: tripHandler.fetchAllDispatchRecords
    }

    const readOtherDispatchRecords = {
        schema: readAllDispatchRecordsSchema,
        preHandler:verifyAdmin,
        handler: tripHandler.fetchOtherDispatchRecords
    }

    const readTripPoolRecords = {
        schema: readTripDispatchPoolSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.fetchUnassignedTripBookings
    }

    const readAllUnassignedTripBookings ={
        schema: readAllUnassignedTripBookingsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.fetchAllUnassignedTripBookings
    }

    const fetchUNallocatedVehiclesAndDrivers = {
        schema: readUnallocatedResourcesSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.fetchUnallocatedVehiclesAndDrivers
    }

    const fetchUnallocatedDrivers = {
        schema: readUnallocatedResourcesSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.fetchUnallocatedDrivers
    }

    const suspendTripDispatch = {
        schema: updateDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.suspendDispatch
    }

    const updateDispatchDetails = {
        schema: updateDispatchDetailsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.updateDispatchDetails
    }

    const fetchDispatch = {
        schema: readDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.getDispatchDetails
    }

    const confirmDispatch = {
        schema: confirmDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.confirmDispatch(fastify)
    }

    const resendNotifications = {
        schema: resendNotificationsSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.resendNotifications
    }

    const recoverDispatch = {
        schema: recoverDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.recoverDispatch
    }

    const runCreateTripsFunction = {
        schema: runCreateTripsFunctionSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.runCreateTripsFunction
    }

    const processTripItems = {
        schema: processTripSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.processTripFunction
    }

    const fetchLiveDispatchData = {
        schema: readLiveDispatchSchema,
        preHandler: verifyAdmin,
        handler: tripHandler.getLiveDispatchDetails
    }

    fastify.put('/', modifyTrip);
    fastify.get('/', readAllTrips);
    fastify.get('/resources', fetchUNallocatedVehiclesAndDrivers);
    fastify.get('/available-drivers', fetchUnallocatedDrivers);
    fastify.get('/:id', readTripDetails);
    fastify.get('/:id/bookings', readTripBookings);
    fastify.get('/:id/route', readTripRoute);
    fastify.get('/:id/dispatch', readTripDispatchRecords);
    fastify.post('/dispatch', readAllDispatchRecords);
    fastify.get('/:id/passenger-pool', readTripPoolRecords);
    fastify.get('/all/unassigned', readAllUnassignedTripBookings);
    fastify.post('/dispatch/suspend', suspendTripDispatch);
    fastify.post('/update-dispatch', updateDispatchDetails);
    fastify.get('/dispatch/:id', fetchDispatch);
    fastify.post('/confirm-dispatch', confirmDispatch);
    fastify.post('/resend-notifications', resendNotifications);
    fastify.post('/recover', recoverDispatch);
    fastify.post('/run-trips', runCreateTripsFunction);
    fastify.post('/process-trip', processTripItems);
    fastify.get('/live/track-dispatch', fetchLiveDispatchData);
    done();
}

module.exports = tripRoutes;

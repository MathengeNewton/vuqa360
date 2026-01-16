const { TripHandler } = require('../../controllers/handler/trips/index');
const { BookingsHandler } = require('../../controllers/handler/bookings/index');
const { 
    fetchDriverDispatchAllocationsSchema,
    handleDispatchResponseSchema,
    fetchDispatchHistorySchema,
    startDispatchSchema,
    endDispatchSchema,
    updateDriverLocationSchema,
    fetchDriverAllocatedDispatchSchema,
    placeBookingSchema,
    cancelBookingSchema,
    fetchRoutesSchema,
    fetchOrganizationsSchema,
    fetchBookingsSchema,
    fetchBookingByIdSchema,
    passengerBoardTripSchema,
    passengerAlightTripSchema,
    driverOnboardViaCodeSchema,
    driverOnboardViaIndexNumberSchema,
    markBookingAsNoShowSchema,
    arriveAtStageSchema,
    updateDispatchStageDetailsSchema,
    AlightTripViaCodeSchema,
    driveroffBoardViaIndexNumberSchema,
    rateServiceFuncSchema,
    checkRatingThresholdSchema,
    FetchDriverLocationSchema
} = require('../schema/mobile/driver');
const { verifyMobile } = require('../../utils/tokenAuthentication');

function MobileRoutes(fastify, options, done) {
    const tripHandler = new TripHandler();
    const bookingHandler = new BookingsHandler();

    const boardTripViaCode ={
        schema: driverOnboardViaCodeSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.boardTripViaCode
    }

    const onBoardViaIndexNumber = {
        schema: driverOnboardViaIndexNumberSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.boardTripViaUserIndexNumber
    }

    const markBookingNoShow = {
        schema: markBookingAsNoShowSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.markBookingAsNoShow
    }

    const arriveAtStage ={
        schema: arriveAtStageSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.driverArriveAtStageHandler
    }

    const readDriverAlloctions = {
        schema: fetchDriverDispatchAllocationsSchema,
        preHandler: verifyMobile,
        handler: tripHandler.getDispatchesForDriver
    };

    const acceptDeclineDispatch = {
        schema: handleDispatchResponseSchema,
        preHandler: verifyMobile,
        handler: tripHandler.actionDispatch
    };

    const fetchDispatchHistory = {
        schema: fetchDispatchHistorySchema,
        preHandler: verifyMobile,
        handler: tripHandler.getDriverDispatchHistory
    };

    const startTripDispatch= {
        schema: startDispatchSchema,
        preHandler: verifyMobile,
        handler: tripHandler.startDispatch
    };

    const endTripDispatch= {
        schema: endDispatchSchema,
        preHandler: verifyMobile,
        handler: tripHandler.endDispatch
    };

    const fetchAllocatedTripDispatch ={
        schema: fetchDriverAllocatedDispatchSchema,
        preHandler: verifyMobile,
        handler: tripHandler.getDriverAllocatedDispatch
    }

    const updateDispatchStages = {
        schema: updateDispatchStageDetailsSchema,
        preHandler: verifyMobile,
        handler: tripHandler.updateDispatchStageDetails
    }

    const manualLocationUpdate = {
        schema: updateDriverLocationSchema,
        preHandler: verifyMobile,
        handler: tripHandler.updateDispatchLocation
    }

    const placeBooking = {
        schema: placeBookingSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.createPassengerBooking
    };

    const cancelBooking = {
        schema: cancelBookingSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.cancelBooking
    }; 

    const fetchRoutes = {
        schema: fetchRoutesSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.fetchRoutes
    };

    const fetchOrganizations = {
        schema: fetchOrganizationsSchema,
        handler: bookingHandler.fetchOrganisations
    };

    const fetchBookings = {
        schema: fetchBookingsSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.fetchMyBookings
    };

    const fetchBookingById = {
        schema: fetchBookingByIdSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.readBookingById
    };

    const boardTrip ={
        schema: passengerBoardTripSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.boardTrip
    }
    

    const alightTrip = {
        schema: passengerAlightTripSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.alightTrip
    };

    const alightViaTripCode = {
        schema: AlightTripViaCodeSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.alightViaTripViaCode
    };


    const alightViaIndexNumber = {
        schema: driveroffBoardViaIndexNumberSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.offBoardTripViaUserIndexNumber
    };

    const rateServiceFunc = {
        schema: rateServiceFuncSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.rateServiceAfterEveryTenTrips
    }

    const checkRatingThreshold = {
        schema: checkRatingThresholdSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.checkRatingThreshold
    }

    const trackDriverLocation = {
        schema: FetchDriverLocationSchema,
        preHandler: verifyMobile,
        handler: bookingHandler.readDriverLocation
    }
    
    fastify.get('/allocations', readDriverAlloctions);
    fastify.post('/action-dispatch', acceptDeclineDispatch);
    fastify.get('/dispatch-history', fetchDispatchHistory);
    fastify.post('/start-dispatch', startTripDispatch);
    fastify.post('/end-dispatch', endTripDispatch);
    fastify.get('/allocated-dispatch', fetchAllocatedTripDispatch);
    fastify.post('/update-location', manualLocationUpdate);
    fastify.post('/refresh-dispatch-details', updateDispatchStages);
    fastify.post('/offboard-via-code', alightViaTripCode);
    fastify.post('/offboard-via-index', alightViaIndexNumber);

    //Passenger apis
    fastify.post('/book', placeBooking);
    fastify.post('/cancel', cancelBooking);
    fastify.get('/routes', fetchRoutes);
    fastify.get('/organizations', fetchOrganizations);
    fastify.get('/bookings', fetchBookings);
    fastify.get('/booking/:id', fetchBookingById);
    fastify.post('/rate-service', rateServiceFunc);
    // fastify.post('/check-threshold', checkRatingThreshold);
    fastify.post('/track-driver', trackDriverLocation);

    fastify.post('/board-trip', boardTrip);
    fastify.post('/board-via-code', boardTripViaCode);
    fastify.post('/board-via-index', onBoardViaIndexNumber);
    fastify.post('/no-show', markBookingNoShow);
    fastify.post('/arrive-at-stage', arriveAtStage);
    fastify.post('/alight', alightTrip);

    done();
}

module.exports = MobileRoutes;

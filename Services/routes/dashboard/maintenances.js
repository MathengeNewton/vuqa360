const { Maintenances } = require('../../controllers/handler/maintenances');
const { 
    createRouteSchema, 
    updateRouteSchema, 
    activateDeactivateRouteSchema, 
    createChargeSchema, 
    updateChargeSchema, 
    createUserTypeSchema, 
    updateUserTypeSchema,
    fetchRoutesSchema,
    fetchChargesSchema,
    fetchUserTypesSchema,
    createVehicleSchema,
    fetchVehiclesSchema,
    fetchRouteSchema,
    fetchRouteBookingsSchema,
    fetchRouteTripsSchema,
    fetchRouteStagesSchema,
    createRouteStageSchema,
    createBulkVehiclesSchema,
    fetchDriversSchema,
    fetchVehicleDetailsSchema,
    updateVehicleSchema,
    activateDeactivateVehicleSchema,
    fetchDriverDetailsSchema,
    fetchDriverContractsSchema,
    createDriverContractsSchema,
    updateDriverDetailsSchema,
    activateDeactivateDriverSchema,
    revokeDriverContractSchema,
    createPassengerContractsSchema,
    fetchAvailableVehiclesSchema,
    fetchRouteStageSchema,
    updateRouteStageSchema
} = require('../schema/maintenances/');
const { verifyAdmin, verifySuperAdmin } = require('../../utils/tokenAuthentication');

function maintenanceRoutes(fastify, options, done) {
    const maintenances = new Maintenances();

    const createRoute = {
        schema: createRouteSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createRoute
    };
    

    const updateRoute = {
        schema: updateRouteSchema,
        preHandler: verifyAdmin,
        handler: maintenances.updateRoute
    };

    const activateDeactivateRoute = {
        schema: activateDeactivateRouteSchema,
        preHandler: verifyAdmin,
        handler: maintenances.activateDeactivateRoute
    };

    const fetchRoutes = {
        schema: fetchRoutesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchRoutes
    };

    const createCharge = {
        schema: createChargeSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createCharge
    };

    const updateCharge = {
        schema: updateChargeSchema,
        preHandler: verifyAdmin,
        handler: maintenances.updateCharge
    };

    const fetchCharges = {
        schema: fetchChargesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchCharges
    };

    const createUserType = {
        schema: createUserTypeSchema,
        preHandler: verifySuperAdmin,
        handler: maintenances.createUserType
    };

    const updateUserType = {
        schema: updateUserTypeSchema,
        preHandler: verifySuperAdmin,
        handler: maintenances.updateUserType
    };

    const fetchUserTypes = {
        schema: fetchUserTypesSchema,
        preHandler: verifySuperAdmin,
        handler: maintenances.fetchUserTypes
    };

    const fetchVehicles ={
        schema: fetchVehiclesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchVehicles
    }

    const fetchAvailableVehicles ={
        schema: fetchAvailableVehiclesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchAvailableVehicles
    }

    const createVehicle = {
        schema: createVehicleSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createVehicle
    };

    const fetchRoute ={
        schema: fetchRouteSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchRouteDetails
    }

    const fetchRouteBookings = {
        schema: fetchRouteBookingsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchRouteBookings
    }

    const fetchRouteTrips = {
        schema: fetchRouteTripsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchRouteTrips
    }

    const fetchRouteStages = {
        schema: fetchRouteStagesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchRouteStages
    }

    const fetchDrivers = {
        schema: fetchDriversSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchDrivers
    }

    const createRouteStages = {
        schema: createRouteStageSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createRouteStage
    }

    const updateRouteStages = {
        schema: updateRouteStageSchema,
        preHandler: verifyAdmin,
        handler: maintenances.updateRouteStage
    }

    const fetchRouteStage = {
        schema: fetchRouteStageSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchStageById
    }

    const createBUlkVehicles = {
        schema: createBulkVehiclesSchema,
        preHandler: verifyAdmin,
        handler: maintenances.bulkUploadVehicle
    }

    const fetchVehicleDetails = {
        schema: fetchVehicleDetailsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchVehicle
    };

    const fetchDriverDetails = {
        schema: fetchDriverDetailsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchDriverDetails
    };

    const fetchDriverContracts = {
        schema: fetchDriverContractsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.fetchDriverContracts
    };

    const createDriverContract = {
        schema: createDriverContractsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createDriverContract
    };

    const updateDriverDetails = {
        schema: updateDriverDetailsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.updateDriverDetails
    };

    const updateVehicleDetails = {
        schema: updateVehicleSchema,
        preHandler: verifyAdmin,
        handler: maintenances.updateVehicle
    };

    const activateDeactivateVehicle = {
        schema: activateDeactivateVehicleSchema,
        preHandler: verifyAdmin,
        handler: maintenances.activateDeactivateVehicle
    };

    const activateDeactivateDriver = {
        schema:activateDeactivateDriverSchema,
        preHandler: verifyAdmin,
        handler:maintenances.activateDeactivateDriver
    }

    const revokeDriverContract ={
        schema:revokeDriverContractSchema,
        preHandler: verifyAdmin,
        handler:maintenances.revokeDriverContract
    }

    const createPassengerContract = {
        schema: createPassengerContractsSchema,
        preHandler: verifyAdmin,
        handler: maintenances.createPassengerContract
    };


    fastify.post('/routes/create', createRoute);
    fastify.put('/routes/update', updateRoute);
    fastify.post('/routes/bookings', fetchRouteBookings);
    fastify.post('/routes/trips', fetchRouteTrips);
    fastify.post('/routes/stages', fetchRouteStages);
    fastify.post('/routes/stages/create', createRouteStages);
    fastify.put('/routes/activate-deactivate', activateDeactivateRoute);
    fastify.get('/routes', fetchRoutes);
    fastify.post('/route', fetchRoute);
    fastify.get('/drivers', fetchDrivers);    
    fastify.post('/vehicle/create', createVehicle);
    fastify.post('/vehicles/bulk', createBUlkVehicles);
    fastify.get('/vehicles', fetchVehicles);
    fastify.get('/available-vehicles', fetchAvailableVehicles);
    fastify.get('/vehicle/:id', fetchVehicleDetails);
    fastify.get('/driver/:id', fetchDriverDetails);
    fastify.get('/driver-contracts/:id', fetchDriverContracts);
    fastify.post('/driver-contract/create', createDriverContract);
    fastify.post('/passenger-contract/create', createPassengerContract);
    fastify.post('/driver-contract/revoke', revokeDriverContract);
    fastify.put('/vehicle', updateVehicleDetails);
    fastify.put('/driver', updateDriverDetails);
    fastify.post('/vehicle/activate-deactivate/:id', activateDeactivateVehicle);
    fastify.post('/driver/activate-deactivate/:id', activateDeactivateDriver);
    fastify.post('/charges/create', createCharge);
    fastify.put('/charges/update', updateCharge);
    fastify.get('/charges', fetchCharges);
    fastify.post('/user-types/create', createUserType);
    fastify.put('/user-types/update', updateUserType);
    fastify.get('/user-types', fetchUserTypes);
    fastify.get('/stage/:id', fetchRouteStage);
    fastify.put('/stage', updateRouteStages);

    done();
}

module.exports = maintenanceRoutes;

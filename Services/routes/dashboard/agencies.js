const { AgencyHandler } = require('../../controllers/handler/agencies/agencies');
const { 
    createAgencySchema, 
    updateAgencySchema,
    readAgencySchema,
    readAgenciesSchema,
    readAgencyUsersSchema,
    createAgencyUserSchema,
    readAgencyBookingsSchema,
    readAgencyTripsSchema,
    createDepartmentSchema,
    fetchDepartmentsSchema,
    toggleActiveSchema,
    readSubAgencySchema,
    fetchNestedOrganisationsSchema,
    fetchSupercapOrganisationsSchema,
    readAgencyAdminUsersSchema,
    readAgencyAdminTariffsSchema,
    readAgencyTariffSchema,
    updateTariffSchema,
    deleteTariffSchema
} = require('../schema/agencies/agencies');
const { verifyAdmin, verifyCAPAdmin } = require('../../utils/tokenAuthentication');

function agencyRoutes(fastify, options, done) {
    const agencyHandler = new AgencyHandler();

    const createAgency = {
        schema: createAgencySchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.createAgencyFunc
    };

    const updateAgency = {
        schema: updateAgencySchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.updateAgency
    };

    const activateDeactivateAgency = {
        schema: toggleActiveSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.activateDeactivateAgency
    }

    const readAgencies = {
        schema: readAgenciesSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencies
    };

    const readAgencyPeople = {
        schema: readAgencyUsersSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyUsers
    };

    const readAgencyAdmins ={
        schema: readAgencyAdminUsersSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyAdmins
    }

    const readAgencyTariffs ={
        schema: readAgencyAdminTariffsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyTariffs
    }

    const readAgencyTariff = {
        schema: readAgencyTariffSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyTariff
    }

    const updateAgencyTariff = {
        schema: updateTariffSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.updateAgencyTariff
    }

    const deleteAgencyTariff = {
        schema: deleteTariffSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.deleteAgencyTariff
    }

    const readAgencyBookings = {
        schema: readAgencyBookingsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyBookings
    };

    const readAgencyTrips = {
        schema: readAgencyTripsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyTrips
    };

    const createAgencyUser = {
        schema: createAgencyUserSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.createAgencyUser
    };

    const fetchAgency = {
        schema: readAgencySchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgency
    }

    const fetchSubAgency = {
        schema: readSubAgencySchema,
        preHandler: verifyCAPAdmin,
        handler: agencyHandler.readAgency
    }

    const fetchAgencyDepartment = {
        schema: fetchDepartmentsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readAgencyDepartments
    }

    const createAgencyDepartment = {
        schema: createDepartmentSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.createAgencyDepartment
    }


    const fetchNestedOrganisations = {
        schema: fetchNestedOrganisationsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readNestedOrganisations
        
    }

    const fetchSupercapOrganisations = {
        schema: fetchSupercapOrganisationsSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readSuperCAPAgencies
        
    }

    const readLeanAgencies = {
        schema: readAgenciesSchema,
        preHandler: verifyAdmin,
        handler: agencyHandler.readLeanAgencies
    };

    fastify.post('/create', createAgency);
    fastify.post('/id', fetchAgency);
    fastify.post('/id/sub', fetchSubAgency);
    fastify.put('/update/:id', updateAgency);
    fastify.put('/activate-deactivate/:id', activateDeactivateAgency);
    fastify.get('/', readAgencies);
    fastify.get('/lean', readLeanAgencies);
    fastify.get('/super-cap', fetchSupercapOrganisations);
    fastify.post('/people', readAgencyPeople);
    fastify.post('/admins', readAgencyAdmins);
    fastify.post('/tariffs', readAgencyTariffs);
    fastify.post('/tariff', readAgencyTariff);
    fastify.put('/tariff', updateAgencyTariff);
    fastify.delete('/tariff/:id', deleteAgencyTariff);
    fastify.post('/bookings', readAgencyBookings);
    fastify.post('/trips', readAgencyTrips);
    fastify.post('/departments/create', createAgencyDepartment);
    fastify.post('/departments/', fetchAgencyDepartment);
    fastify.post('/organizations', fetchNestedOrganisations);
    fastify.post('/create-user', createAgencyUser);
    done();
}

module.exports = agencyRoutes;

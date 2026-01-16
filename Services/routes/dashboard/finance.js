const { FinanceManagementHandler } = require('../../controllers/handler/finance/index');
const { 
    createChargeSchema,
    fetchChargesSchema,
    fetchChargeSchema,
    updateChargeSchema,
    fetchChargesChartSchema,
    createChargeChartSchema,
    updateChargeChartSchema,
    fetchPassengerDataSchema,
    fetchOrganisationsDataSchema
} = require('../schema/charges/index');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function financesRoute(fastify, options, done) {
    const financeHandler = new FinanceManagementHandler();

    const createCharge = {
        schema: createChargeSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.createCharge
    };

    const fetchCharges = {
        schema: fetchChargesSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.fetchCharges
    };

    const fetchCharge = {
        schema: fetchChargeSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.fetchCharge
    }

    const updateCharge = {
        schema: updateChargeSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.updateCharge
    };

    const createChargeChart = {
        schema: createChargeChartSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.createChargeChart
    };

    const updateChargeChart = {
        schema: updateChargeChartSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.setActiveCharge
    };

    const fetchChargesChart = {
        schema: fetchChargesChartSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.fetchChargesChart
    };

    const fetchPassengerBillingData = {
        schema: fetchPassengerDataSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.fetchPassengerBillingData
    };

    const fetchOrganisationBillingData = {
        schema: fetchOrganisationsDataSchema,
        preHandler: verifyAdmin,
        handler: financeHandler.fetchPassengerBillingData
    };

  

    fastify.post('/charges', createCharge);
    fastify.put('/charges', updateCharge);
    fastify.get('/charges', fetchCharges);
    fastify.get('/charge/:id', fetchCharge);
    fastify.get('/passenger-payments', fetchPassengerBillingData);
    fastify.get('/organisation-payments', fetchOrganisationBillingData);
    fastify.post('/charge-chart', createChargeChart);
    fastify.delete('/charge-chart', updateChargeChart);
    fastify.get('/charge-chart', fetchChargesChart);

    done();
}

module.exports = financesRoute;

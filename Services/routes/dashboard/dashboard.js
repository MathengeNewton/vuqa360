const { DashData } = require("../../controllers/handler/dashboard/index");
const { 
    fetchDashboardDataSchema,
    fetchSystemUsersSchema,
    fetchDispatchdDataSchema,
    fetchAccountsDataSchema
} = require('../schema/dashboard/index');
const { verifyAdmin, verifySuperAdmin,
    verifyAccounts,
    verifyDispatch } = require('../../utils/tokenAuthentication');

function dashboardData(fastify, options, done) {
    const dashData = new DashData();
    
    const fetchSuperAdminDashboardData = {
        schema: fetchDashboardDataSchema, 
        preHandler: verifyAdmin, 
        handler: dashData.fetchSuperAdminDashboardData 
    };

    const fetchAdminDashboardData = {
        schema: fetchDashboardDataSchema, 
        preHandler: verifyAdmin, 
        handler: dashData.fetchSuperAdminDashboardData 
    };

    const fetchDispatchDashboardData = {
        schema: fetchDispatchdDataSchema, 
        preHandler: verifyDispatch, 
        handler: dashData.fetchSuperAdminDashboardData 
    };

    const fetchAccountsDashboardData = {
        schema: fetchAccountsDataSchema, 
        preHandler: verifyAccounts, 
        handler: dashData.fetchSuperAdminDashboardData 
    };

    const fetchSystemUsers = {
        schema: fetchSystemUsersSchema, 
        preHandler: verifySuperAdmin, 
        handler: dashData.fetchNonSuperAdminUsers 
    };

    fastify.get('/admin', fetchAdminDashboardData);
    fastify.get('/superadmin', fetchSuperAdminDashboardData);
    fastify.get('/dispatch', fetchDispatchDashboardData);
    fastify.get('/accounts', fetchAccountsDashboardData);
    fastify.get('/users', fetchSystemUsers);

    done();
}

module.exports = dashboardData;

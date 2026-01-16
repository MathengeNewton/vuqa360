const { DashAuth } = require("../../controllers/handler/auth/dash-auth");
const { MobileAuth } = require("../../controllers/handler/auth/mobile-auth");
const { accountLoginSchema,recoverPasswordchema,ActionActivateDeactivateUserAccountSchema,userDeassignAgencySchema,activateDeactivateUserAccountSchema, activateUserAccountSchema, getUserTypesSchema, fetchUserLogsSchema, accountToggle2faSchema,getUserDataSchema, change2FATypeSchema, createAdminSchema, resetSelfPasswordSchema, updateDashboardUserSchema, fetchUserByCodeSchema, userAssignAgencySchema } = require('../schema/auth/admin');
const { verifyAdmin, verifySuperAdmin } = require('../../utils/tokenAuthentication');

function dashAuth(fastify, options, done) {
    const AdminHandler = new DashAuth();
    const mobileAuthHandler = new MobileAuth();

    const accountLogin = {
        schema: accountLoginSchema,
        handler: AdminHandler.adminUserLogin
    };

    const createAdminAccount = {
        schema: createAdminSchema,
        preHandler: verifySuperAdmin,
        handler: AdminHandler.createAdminUser
    };

    const activateDeactivateUserAccount = {
        schema: activateDeactivateUserAccountSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.activateDeactivateUser
    }

    const resetPassword = {
        schema: recoverPasswordchema,
        handler: AdminHandler.recoverPassword
    };

    const selfResetPass = {
        schema: resetSelfPasswordSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.resetPassword
    }

    const fetchUserTypes ={
        schema: getUserTypesSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.getUserTypes
    }

    const fetchUserData = {
        schema: getUserDataSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.getUserData
    }

    const toggle2FA = {
        schema:accountToggle2faSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.toggle2FA
    };

    const change2FA = {
        schema:change2FATypeSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.change2FAType
    };

    const fetchUserLogs = {
        schema:fetchUserLogsSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.fetchUserLogs
    };

    const activateAccount ={
        schema:activateUserAccountSchema,
        handler: AdminHandler.activateAdminUser

    }

    const updateUserDetails = {
        schema: updateDashboardUserSchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.updateDashboardUser
    }

    const fetchUserByCode = {
        schema: fetchUserByCodeSchema,
        handler: mobileAuthHandler.fetchUserByCode
    }

    const activateDeactivateUserAccountByCode = {
        schema: ActionActivateDeactivateUserAccountSchema,
        handler: mobileAuthHandler.activateUserByCode
    }

    const userDeassignAgency = {
        schema: userDeassignAgencySchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.deassignAgency
    }

    const userAssignAgency = {
        schema: userAssignAgencySchema,
        preHandler: verifyAdmin,
        handler: AdminHandler.assignAgency
    }

    fastify.post('/login', accountLogin);
    fastify.post('/code-user/', fetchUserByCode);
    fastify.post('/action-user', activateDeactivateUserAccountByCode);
    fastify.post('/create-admin', createAdminAccount);
    fastify.get('/user-types', fetchUserTypes);
    fastify.post('/user-data', fetchUserData);
    fastify.post('/assign', userAssignAgency);
    fastify.post('/deassign', userDeassignAgency);
    fastify.post('/reset-password', resetPassword);
    fastify.post('/activate-account', activateAccount);
    fastify.post('/pass-reset', selfResetPass);
    fastify.get('/user-logs', fetchUserLogs);
    fastify.post('/activate-deactivate', activateDeactivateUserAccount);
    fastify.put('/update-user', updateUserDetails);
    fastify.post('/toggle-2fa', toggle2FA);
    fastify.post('/change-2fa', change2FA);

    done();
}

module.exports = dashAuth;
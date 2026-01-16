const { MobileAuth } = require("../../controllers/handler/auth/mobile-auth");
const { 
    loginSchema,
    resetPasswordSchema,
    recoverPasswordSchema,
    registerSchema,
    fetchProfileSchema,
    registerDeviceSchema,
    actionAccountSchema,
    updateProfileSchema
} = require('../schema/auth/mobile');

const { verifyMobile } = require('../../utils/tokenAuthentication');

function MobileAuthentication(fastify, options, done) {
    const mobileAuth = new MobileAuth();

    const accountLogin = {
        schema: loginSchema,
        handler: mobileAuth.login
    };

    const registerAccount = {
        schema: registerSchema,
        handler: mobileAuth.registerAccount
    };

    const actionAccount = {
        schema: actionAccountSchema,
        handler: mobileAuth.activateAccount
    };

    const recoverAccount = {
        schema: recoverPasswordSchema,
        handler: mobileAuth.recoverAccount
    };

    const resetPassword = {
        schema: resetPasswordSchema,
        preHandler: verifyMobile,
        handler: mobileAuth.resetPassword
    };

    const fetchUserProfile = {
        schema: fetchProfileSchema,
        preHandler: verifyMobile,
        handler: mobileAuth.fetchUserProfile
    }

    const updateUserProfile = {
        schema: updateProfileSchema,
        preHandler: verifyMobile,
        handler: mobileAuth.updateUserProfile
    }

    const registerDevice = {
        schema: registerDeviceSchema,
        preHandler: verifyMobile,
        handler: mobileAuth.registerDevice
    }
    
    fastify.post('/login', accountLogin);
    fastify.post('/register', registerAccount);
    fastify.post('/reset-password', resetPassword);
    fastify.post('/recover-account', recoverAccount);
    fastify.post('/register-device', registerDevice);
    fastify.get('/profile', fetchUserProfile);
    fastify.put('/profile', updateUserProfile);
    fastify.post('/action-account', actionAccount);

    done();
}

module.exports = MobileAuthentication;
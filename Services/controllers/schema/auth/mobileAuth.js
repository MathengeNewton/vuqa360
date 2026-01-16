const joi  = require('../entry');

const loginSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    password: joi.string().min(6),
});

const registerDeviceSchema = joi.object({
    token: joi.string().required(),
});

const resetPasswordSchema = joi.object({
    password: joi.string().min(6).max(320).required(),
});


const registerMobileSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    first_name: joi.string().required(),
    last_name: joi.string().required(),
    index_no: joi.string(),
    mobileNumber: joi.string().pattern(/^[0-9]{10,15}$/).required(),
    agencyId: joi.string().allow('').optional(), 
    role: joi.string().valid('DRIVER', 'PASSENGER').required(),
    profilePhoto: joi.string().uri().allow('').optional(),
    contract_expiry: joi.string().allow(null, '').optional(),
});

const recoverAccountSchema = joi.object({
    email: joi.string().email().required()
});


const actionAccountRegistrationSchema = joi.object({
    status: joi.string().required(),
    user_id: joi.string().required()
});

const activationSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    code: joi.string().min(25).required(),
});

module.exports = {
    loginSchema,
    resetPasswordSchema,
    registerMobileSchema,
    recoverAccountSchema,
    activationSchema,
    registerDeviceSchema,
    actionAccountRegistrationSchema
}
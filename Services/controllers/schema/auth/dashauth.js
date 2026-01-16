const joi  = require('../entry');

const adminLoginSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    password: joi.string().min(6),
})

const recoverPasswordSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
})

const createAdminSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    username: joi.string().min(6).required(),
    mobileNumber: joi.string().pattern(/^[0-9]{10,15}$/).required(),
    role: joi.string().valid('ADMIN', 'DISPATCH', 'ACCOUNTS').required(),
    agencyId: joi.string().allow('').optional(), 
    departmentId: joi.string().allow('').optional(), 
    approverId: joi.string().allow('').optional()
});

const updateAdminSchema =joi.object({
    id: joi.string().required(),
    email: joi.string().email().min(6).max(320).lowercase().required(),
    username: joi.string().min(6).required(),
    mobileNumber: joi.string().pattern(/^[0-9]{10,15}$/).allow('').optional(),
    agencyId: joi.string().allow('').optional(), 
    index_no: joi.string().allow('').optional(), 
    departmentId: joi.string().allow('').optional(), 
    role: joi.string().valid('ADMIN', 'DISPATCH', 'ACCOUNTS','CAPAPROVER','CAPADMIN','DRIVER', 'PASSENGER').allow('').optional(),
    approverId: joi.string().allow('').optional(),
    status: joi.string().valid('ACTIVE', 'INACTIVE','PENDING_APPROVAL').allow('').optional(),
    account_type: joi.string().valid('SECURITY', 'REGULAR').allow('').optional(),
    contract_expiry: joi.string().allow('').optional(),
    department: joi.string().allow('').optional()
});


const createCAPAdminSchema = joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    username: joi.string().min(6).required(),
    password: joi.string().min(6).required(), 
    mobileNumber: joi.string().pattern(/^[0-9]{10,15}$/).optional(),
    agencyId: joi.string().optional(), 
    organisationId: joi.string(),
    departmentId: joi.string().optional().optional(),
    approverId: joi.string().optional(), 
    drivingLicensePhoto: joi.string().uri().optional(),
    profilePhoto: joi.string().uri().optional(),
})


const activationSchema = joi.object({
    code: joi.string().min(25).required(),
})

const deactivateUserSchema = joi.object({
    id: joi.string().required(),
})

const fetchUserDataSchema =joi.object({
    id: joi.string().required(),
})

module.exports = {
    adminLoginSchema,
    recoverPasswordSchema,
    createAdminSchema,
    updateAdminSchema,
    createCAPAdminSchema,
    activationSchema,
    deactivateUserSchema,
    fetchUserDataSchema
}
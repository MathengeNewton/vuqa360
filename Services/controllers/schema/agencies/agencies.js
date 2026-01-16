const Joi = require('joi');
const joi  = require('../entry');

const createAgencySchema = Joi.object({
    name: Joi.string().min(3).max(255).required(),
    type: Joi.string().valid('CAPACCOUNT', 'SUPERCAPACCOUNT').required(),
    parentAgencyId: Joi.string().allow('', null).optional()
});




const createAgencyUserSchema = Joi.object({
    email: joi.string().email().min(6).max(320).lowercase().required(),
    username: joi.string().min(6).required(),
    mobileNumber: joi.string().pattern(/^[0-9]{10,15}$/).required(),
    role: joi.string().valid('CAPADMIN', 'CAPAPROVER').required(),
    agencyId: joi.string().allow('').required(), 
    departmentId: joi.string().allow('').optional(), 
    index_no: joi.string().allow('').optional(), 
    approverId: joi.string().allow('').optional()
});


const createAgencyDepartmentSchema = Joi.object({
    agencyId: Joi.string().uuid().required(),
    name: Joi.string().min(3).max(255).required(),
});

module.exports = {
    createAgencySchema,
    createAgencyUserSchema,
    createAgencyDepartmentSchema
};
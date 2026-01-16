const joi = require('../entry');
const Joi = require('joi');

const createChargeSchema = Joi.object({
    charge_per_km: joi.number().required(),
    vehicle_capacity: joi.number().required(),
    chart_id: joi.string().required(),
    agency_id: joi.string().required()
});

const editChargeSchema = Joi.object({
    id: joi.string().required(),
    lower_limit:  joi.number().optional(),
    upper_limit:  joi.number().optional(),
    is_active:  joi.boolean().optional(),
});

const createChargeChartSchema = Joi.object({
    lower_limit:  joi.number(),
    upper_limit:  joi.number(),
});

const updateChargeChartSchema = Joi.object({
    id:  joi.string()
});


module.exports = {
    createChargeSchema,
    editChargeSchema,
    createChargeChartSchema,
    updateChargeChartSchema
};

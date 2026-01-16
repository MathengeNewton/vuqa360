const Joi = require('joi');
const joi  = require('../entry');

const createTripsSchema = Joi.object({
    trip_code: Joi.string().required(),
    recurrence: Joi.string().valid('ONCE', 'DAILY', 'WEEKLY', 'MONTHLY').required(),
    routeId: Joi.string().required(),
    start_date: Joi.string().allow('', null)
});

const updateTripSchema = Joi.object({
    id: Joi.string().required(),
    trip_code: Joi.string().allow('', null).optional(),
    recurrence: Joi.string().valid('ONCE', 'DAILY', 'WEEKLY', 'MONTHLY').allow('', null),
    start_date: Joi.string().allow('', null).optional()
});

const editRouteSchema = Joi.object({
    action: Joi.string().valid('accept', 'decline').allow('', null),
    dispatchId: Joi.string().required()
})

module.exports = {
    createTripsSchema,
    updateTripSchema,
    editRouteSchema
};

const joi = require('../entry');
const Joi = require('joi');

const createRouteSchema = Joi.object({
    start_point: joi.string().required(),
    start_point_coordinates: joi.string().allow('').optional(),
    end_point: joi.string().required(),
    vehicle_id: joi.string().allow('').optional(),
    agency_id: joi.string().required(),
    end_point_coordinates: joi.string().allow('').optional(),
    estimate_length: joi.string(),
    route_code: joi.string().required(),    
    session: joi.string().allow('').optional(),    
    route_type: joi.string().required(),    
});

const editRouteSchema = Joi.object({
    id: joi.string().required(),
    route_code: Joi.string().allow('').optional(),
    estimate_length: Joi.string().allow(0).optional(),
    vehicle_id: Joi.string().allow('').optional(),
    agency_id: Joi.string().allow('').optional(),
    end_point: Joi.string().allow('').optional(),
    end_point_coordinates: Joi.string().allow('').optional(),
    start_point: Joi.string().allow('').optional(),
    start_point_coordinates: Joi.string().allow('').optional(),
    status: joi.string().allow('').optional(),
});

const activateDeactivateRouteSchema = Joi.object({
    id: Joi.string().required(),
    status: Joi.boolean().required()
});

const createChargeSchema = Joi.object({
    vehicleId: Joi.string().required(),
    km_litre: Joi.number().required(),
    cost_litre: Joi.number().required(),
    driver_cost_hr: Joi.number().required(),
    charge_per_km: Joi.number().required(),
});

const editChargeSchema = Joi.object({
    id: Joi.string().required(),
    type: Joi.string().optional(),
    amount: Joi.number().optional()
});

const createStageSchema = Joi.object({
    name: Joi.string().required(),
    routeId: Joi.string().required(),
    coordinates: Joi.string().allow('').optional(),
    distance_from_source: Joi.number().allow(0,null).optional(),
});

const updateStageSchema = Joi.object({
    name: Joi.string().required(),
    id: Joi.string().required(),
    coordinates: Joi.string().allow('').optional(),
    distance_from_source: Joi.number().allow(0,null).optional(),
});

const createUserTypeSchema = Joi.object({
    role: Joi.string().valid('SUPERADMIN', 'ADMIN', 'TRANSAPORT', 'ACCOUNTS', 'CAPADMIN', 'CAPAPROVER', 'DRIVER', 'PASSENGER').required()
});

const editUserTypeSchema = Joi.object({
    id: Joi.string().required(),
    role: Joi.string().valid('SUPERADMIN', 'ADMIN', 'TRANSAPORT', 'ACCOUNTS', 'CAPADMIN', 'CAPAPROVER', 'DRIVER', 'PASSENGER').optional()
});

const createDriverContractSchema = Joi.object({
    expiry_date: Joi.string().required(),
    start_date: Joi.string().required(),
    driver_id: Joi.string().required(),
    type: Joi.string().valid('PARMANENT', 'TEMPOR').required()
});

const createPassengerContractSchema = Joi.object({
    expiry_date: Joi.string().required(),
    start_date: Joi.string().required(),
    passenger_id: Joi.string().required(),
    type: Joi.string().valid('PARMANENT', 'TEMPOR').required()
});

const createVehicleSchema = Joi.object({
    registration: Joi.string().required(),
    capacity: Joi.number().integer().min(1).required(),
    fleet_number: Joi.string().required(),
    driver_id: Joi.string().allow('').optional(),
    status: Joi.string().valid('ACTIVE', 'MAINTENANCE','SUSPENDED','INACTIVE').required(),
    ownership: Joi.string().valid('OWNED', 'OUTSOURCED').required(),
    fuel_type: Joi.string().valid('PETROL', 'DIESEL', 'ELECTRIC').required(),
    make: Joi.string().required(),
    model: Joi.string().required(),
    current_mileage: Joi.number().precision(2).allow('').optional(),
    service_mileage: Joi.number().precision(2).allow('').optional(),
    next_inspection: Joi.date().allow('').optional(),
    km_litre: Joi.number().precision(2).allow('').optional(),
});

const updateVehicleSchema = Joi.object({
    id: Joi.string().allow('').required(),
    registration: Joi.string().allow('').optional(),
    capacity: Joi.number().integer().min(1).allow('').optional(),
    fleet_number: Joi.string().allow('').optional(),
    driver_id: Joi.string().allow('').allow('').optional(),
    status: Joi.string().valid('ACTIVE', 'MAINTENANCE','SUSPENDED','INACTIVE').allow('').optional(),
    ownership: Joi.string().valid('OWNED', 'OUTSOURCED').allow('').optional(),
    fuel_type: Joi.string().valid('PETROL', 'DIESEL', 'ELECTRIC').allow('').optional(),
    make: Joi.string().allow('').optional(),
    model: Joi.string().allow('').optional(),
    current_mileage: Joi.number().precision(2).allow('').optional(),
    service_mileage: Joi.number().precision(2).allow('').optional(),
    next_inspection: Joi.date().allow('').optional(),
    km_litre: Joi.number().precision(2).allow('').optional(),
});

const updateDriverDetailsSchema = Joi.object({
    email: Joi.string().allow('').optional(),
    mobileNumber: Joi.string().allow('').optional(),
    username: Joi.string().allow('').optional(),
    id: Joi.string().required()
});

const revokeDriverContractSchema = Joi.object({
    driver_id: Joi.string().required()
});

module.exports = {
    createRouteSchema,
    editRouteSchema,
    activateDeactivateRouteSchema,
    createChargeSchema,
    editChargeSchema,
    createUserTypeSchema,
    editUserTypeSchema,
    createVehicleSchema,
    createStageSchema,
    updateVehicleSchema,
    createDriverContractSchema,
    updateDriverDetailsSchema,
    revokeDriverContractSchema,
    createPassengerContractSchema,
    updateStageSchema
};

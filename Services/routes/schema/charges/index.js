const fetchChargesSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all charges',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchChargeSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch charge',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params:{
        type: 'object',
        properties: {
            id: { type: 'string', format: 'uuid' },
        },
        required: ['id']
    }
}

const createChargeSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Create charges',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            charge_per_km: { type: 'number' },
            vehicle_capacity: { type: 'number' },
            chart_id: { type: 'string' },
            agency_id: { type: 'string' },
        },
        required: ['charge_per_km', 'vehicle_capacity', "chart_id", "agency_id"]
    }
};


const updateChargeSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'update charges',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            id: { type: 'string', format: 'uuid' },
            lower_limit: { type: 'number' },
            upper_limit: { type: 'number' },
            is_active: { type: 'boolean' }
        },
        required: ['id']
    }
};

const fetchChargesChartSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch charge chart',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchPassengerDataSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all passengers payment details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchOrganisationsDataSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all organisations payment details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const createChargeChartSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'Create charge chart item',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            lower_limit: { type: 'number' },
            upper_limit: { type: 'number' }
        },
        required: ['lower_limit', 'upper_limit']
    }
};


const updateChargeChartSchema = {
    tags: ['Finances'],
    consumes: ['multipart/form-data'],
    summary: 'update charge chart',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            id: { type: 'string', format: 'uuid' },
        },
        required: ['id']
    }
};

module.exports = {
    createChargeSchema,
    fetchChargesSchema,
    updateChargeSchema,
    fetchChargesChartSchema,
    createChargeChartSchema,
    updateChargeChartSchema,
    fetchPassengerDataSchema,
    fetchOrganisationsDataSchema,
    fetchChargeSchema
};

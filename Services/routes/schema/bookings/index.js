const fetchBookingsSchema = {
    tags: ['Bookings'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all bookings',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },query:{
        type: 'object',
        properties: {
            filter: { type: 'string' },
            secondFilter: { type: 'string' },
            thirdFilter: { type: 'string' },
            fourthFilter: { type: 'string' },
            fifthFilter: { type: 'string' },
            date: { type: 'string' }
        },
        additionalProperties: true
    }
};

const fetchDashboardBookingsResourcesSchema = {
    tags: ['Bookings'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all clients and routes for dashboard bookings',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchBookingByIdSchema = {
    tags: ['Bookings'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all bookings',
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
};

const placeBookingSchemaSchema = {
    tags: ['Bookings'],
    consumes: ['multipart/form-data'],
    summary: 'PLace Booking For passenger',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            route_id: { type: 'string', format: 'uuid' },
            stage_id: { type: 'string', format: 'uuid' },
            user_id: { type: 'string', format: 'uuid' },
            trip_date: { type: 'string' },
        },
        required: ['route_id','stage_id','user_id','trip_date']
    }
};



module.exports = {
    fetchBookingsSchema,
    fetchBookingByIdSchema,
    fetchDashboardBookingsResourcesSchema,
    placeBookingSchemaSchema
};

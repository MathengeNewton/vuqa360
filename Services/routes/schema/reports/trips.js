const fetchTripsReportsSchema = {
    tags: ['Reports'],
    consumes: ['application/json'],
    summary: 'Fetch trip reports with filters.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'object',
        properties: {
            session: { 
                type: 'string', 
                description: 'Trip session filter.' 
            },
            route_type: { 
                type: 'string', 
                description: 'Type of route.' 
            },
            route_id: { 
                type: 'string', 
            },
            client_id: { 
                type: 'string', 
            },
            startDate: { 
                type: 'string', 
            },
            endDate: { 
                type: 'string', 
            }
        }
    }
};


const fetchRouteBookingReportsSchema = {
    tags: ['Reports'],
    consumes: ['application/json'],
    summary: 'Fetch route bookings report.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'object',
        properties: {
            clientId: { type: 'string' },
            agency_id: { type: 'string' },
            routeId: { type: 'string' },
            route_id: { type: 'string' },
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            session: { type: 'string' },
            routeType: { type: 'string' },
            route_type: { type: 'string' },
            searchQuery: { type: 'string' },
            search_query: { type: 'string' },
            sortBy: { type: 'string' },
            sortOrder: { type: 'string' },
        },
        additionalProperties: false,
    }
};

const fetchPassengerSpendingReportsSchema = {
    tags: ['Reports'],
    consumes: ['application/json'],
    summary: 'Fetch passenger spending report.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'object',
        properties: {
            clientId: { type: 'string' },
            agency_id: { type: 'string' },
            routeId: { type: 'string' },
            route_id: { type: 'string' },
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            session: { type: 'string' },
            routeType: { type: 'string' },
            route_type: { type: 'string' },
            searchQuery: { type: 'string' },
            search_query: { type: 'string' },
            sortBy: { type: 'string' },
            sortOrder: { type: 'string' },
            page: { type: 'integer' },
            limit: { type: 'integer' }
        },
        additionalProperties: false,
    }
};

const fetchDriverTripsReportSchema = {
    tags: ['Reports'],
    consumes: ['application/json'],
    summary: 'Fetch driver performance report data.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'object',
        properties: {
            startDate: { type: 'string',  description: 'Start date for the report period (ISO 8601)' },
            endDate: { type: 'string', description: 'End date for the report period (ISO 8601)' },            
            searchQuery: { type: 'string', description: 'Filter by a specific vehicle ID, or driver name' },
            page: { type: 'integer', minimum: 1, default: 1 },
            limit: { type: 'integer', minimum: 1, default: 20 }
        },
        additionalProperties: false,
    }
};

const fetchAdminPassengerSpendingReportsSchema = {
    tags: ['Reports'],
    consumes: ['application/json'],
    summary: 'Fetch admin passenger spending report.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'object',
        properties: {
            clientId: { type: 'string' },
            agency_id: { type: 'string' },
            routeId: { type: 'string' },
            route_id: { type: 'string' },
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            session: { type: 'string' },
            routeType: { type: 'string' },
            route_type: { type: 'string' },
            searchQuery: { type: 'string' },
            search_query: { type: 'string' },
            sortBy: { type: 'string' },
            sortOrder: { type: 'string' },
            page: { type: 'integer' },
            limit: { type: 'integer' }
        },
        additionalProperties: false,
    }
};


module.exports = {  
    fetchTripsReportsSchema,
    fetchDriverTripsReportSchema,
    fetchRouteBookingReportsSchema,
    fetchPassengerSpendingReportsSchema,
    fetchAdminPassengerSpendingReportsSchema
};

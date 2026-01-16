
const updateTripSchema = {
    tags: ['Trip Management'],
    consumes: ['multipart/form-data'],
    summary: 'Update trip details',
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
            trip_code: { type: 'string' },
            recurrence: { type: 'string', enum: ['ONCE', 'DAILY','WEEKLY','MONTHLY'] },
            start_date: { type: 'string' },
        }
    }
};

const readTripsSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch all trips',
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

const readTripDetailsSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch all trips',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The ID of the item' }
        },
        required: ['id']
      },
};


const readTripBookingsSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch all trips',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The ID of the item' }
        },
        required: ['id']
      }
};

const readTripRouteSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch trip route details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
        id: { type: 'string', description: 'The ID of the item' }
    },
        required: ['id']
    }
};

const readTripDispatchSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch dispatch records by trip id.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
        id: { type: 'string', description: 'The ID of the item' }
    },
        required: ['id']
    }
};

const readAllDispatchRecordsSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch All dispatch records.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            trip_status: { type: 'string' },
            trip_date_from: { type: 'string' },
            trip_date_to: { type: 'string' },
            route_type: { type: 'string' },
            session: { type: 'string' }
        }
    }
}

const readTripDispatchPoolSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch unassigned bookings.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
        id: { type: 'string', description: 'The ID of the item' }
    },
        required: ['id']
    }
};

const readAllUnassignedTripBookingsSchema={
    tags: ['Trip Management'],
    summary: 'Fetch unassigned bookings.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const readUnallocatedResourcesSchema = {
    tags: ['Trip Management'],
    summary: 'Fetch Unassigned trip resources.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const updateDispatchSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Suspend dispatch',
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
            dispatchId: { type: 'string' },           
        },
        required: ['dispatchId'],
    },
};

const updateDispatchDetailsSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Allocate Driver to dispatch',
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
            starting_millage: { type: 'string' },
            ending_millage: { type: 'string' },
            dispatch_code: { type: 'string' },
            trackedDistance: { type: 'string' },
            id: { type: 'string' },
        },
        required: ['id'],
    },
};

const readDispatchSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Fetch Dispatch Details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    params: {
        type: 'object',
        properties: {
            id: { type: 'string', format: 'uuid' },
        },
        required: ['id'],
    },
}

const readLiveDispatchSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Fetch Live Dispatch Details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    params: {
        type: 'object',
        properties: {
            id: { type: 'string', format: 'uuid' },
        }
    },
}

const confirmDispatchSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Confirm Dispatch',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                id: { type: 'string' },
            },
            required: ['id'],
        },
    },
};

const resendNotificationsSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Resend Notifications',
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
            dispatchId: { type: 'string' },
        },
        required: ['dispatchId'],
    },
}

const recoverDispatchSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Recover Dispatch',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
            type: 'object',
            properties: {
                id: { type: 'string' },
            },
            required: ['id'],
        },
};

const runCreateTripsFunctionSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Run Create Trips Function',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
            type: 'object',
            properties: {
                start_date: { type: 'string' },
                end_date: { type: 'string' },
                client: { type: 'string' },
                route_type: { type: 'string', enum: ['SECURITY', 'REGULAR'] }},
            required: ['start_date', 'end_date', 'client', 'route_type'],
        },
};

const processTripSchema = {
    tags: ['Trip Management'],
    consumes: ['application/json'],
    summary: 'Process Trip',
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
            bookingsToUpdate: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        booking_id: { type: 'string' },
                        dispatch_id: { type: ['string', 'null'] },
                    },
                    required: ['booking_id', 'dispatch_id'],
                },
            },
            dispatchesToDelete: {
                type: 'array',
                items: { type: 'string' },
            },
            dispatchesToCreate: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        vehicle: { type: 'string' },
                    },
                    required: ['id', 'vehicle'],
                },
            },
        }
    },
};


module.exports = {
    readDispatchSchema,
    updateTripSchema,
    readTripDetailsSchema,
    readTripsSchema,
    readTripBookingsSchema,
    readTripRouteSchema,
    readTripDispatchSchema,
    readTripDispatchPoolSchema,
    readUnallocatedResourcesSchema,
    updateDispatchDetailsSchema,
    updateDispatchSchema,
    readAllDispatchRecordsSchema,
    readAllUnassignedTripBookingsSchema,
    confirmDispatchSchema,
    resendNotificationsSchema,
    recoverDispatchSchema,
    runCreateTripsFunctionSchema,
    processTripSchema,
    readLiveDispatchSchema
};

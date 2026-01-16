

const fetchDriverDispatchAllocationsSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Fetch Driver dispatch allocations.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const handleDispatchResponseSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Handle dispatch allocations response (Accept/Decline dispatch).',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            action: { type: 'string', enum: ['accept','decline'] },
            dispatchId: { type: 'string' },
            lat: { type: 'string' },
            lng: { type: 'string' }
        },
        required: ['action', 'dispatchId']
    }
}


const startDispatchSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Start Trip',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            dispatchId: { type: 'string' },
        },
        required: ['dispatchId' ]
    }
}

const endDispatchSchema = {
    tags: ['Driver Application APIs'],
    summary: 'End Trip.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            dispatchId: { type: 'string' },
            lat: { type: 'string' },
            lng: { type: 'string' },
            trackedDistance: { type: 'string' }
        },
        required: ['dispatchId','trackedDistance']
    }
}

const fetchDispatchHistorySchema = {
    tags: ['Driver Application APIs'],
    summary: 'Fetch Driver Dispatch allocation History',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const updateDriverLocationSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Update live location',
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
            locations: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        lat: { type: 'number' },
                        lng: { type: 'number' },
                        distance_travelled: { type: 'number' },
                    },
                    required: ['lat', 'lng','distance_travelled'],
                },
            },
        },
        required: ['dispatchId'],
    },
};

const driverOnboardViaCodeSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Onboard rider onto trip via code.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            trip_code: { type: 'string' },
            boarded_at: { type: 'string' },
            onBoardingDistance: { type: 'string' }
        },
        required: ['trip_code', 'boarded_at','onBoardingDistance']
    }
}

const driverOnboardViaIndexNumberSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Onboard rider onto trip via index number.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            index_number: { type: 'string' },
            dispatch_id: { type: 'string' },
            boarded_at: { type: 'string' },
            stage_id: { type: 'string' },
            onBoardingDistance: { type: 'string' }
        },
        required: ['index_number', 'dispatch_id', 'boarded_at', 'onBoardingDistance']
    }
}

const markBookingAsNoShowSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Mark Booking as no show.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            booking_id: { type: 'string' },
        },
        required: ['booking_id']
    }
}

const arriveAtStageSchema ={
    tags: ['Driver Application APIs'],
    summary: 'Mark arrive at stage.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            stage_id: { type: 'string' },
            dispatch_id: { type: 'string' },
        },
        required: ['stage_id', 'dispatch_id']
    }
}


const fetchDriverAllocatedDispatchSchema ={
    tags: ['Driver Application APIs'],
    summary: 'Fetch Driver allocated dispatch',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const updateDispatchStageDetailsSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Update dispatch Details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            dispatch_id: { type: 'string' },
        },
        required: ['dispatch_id']
    }
}

const placeBookingSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Place booking.',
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
            route_id: { type: 'string' },
            stage_id: { type: 'string' },
            trip_date: { type: 'string' },
            advance_dates: {
                type: 'array',
                items: {
                    type: 'string'
                },
            },
        },
        required: ['route_id', 'trip_date','stage_id'],
    }
}


const cancelBookingSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Cancel booking.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            bookingId: { type: 'string' }
        },
        required: ['bookingId']
    }
}

const fetchRoutesSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Fetch Routes.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const fetchOrganizationsSchema = {
    tags: ['Passenger Application APIs'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Organizations.'   
}

const fetchBookingsSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Fetch Bookings.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const fetchBookingByIdSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Fetch booking BY ID.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
            id: { type: 'string' }
        },
        required: ['id']
    }
}

const passengerBoardTripSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Onboard onto trip after scanning qr.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            stage_id: { type: 'string' },
            dispatch_id: { type: 'string' },
            boarded_at:{type: 'string'}
        },
        required: ['dispatch_id','boarded_at']
    }
}

const passengerAlightTripSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Passenger alight trip.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            dispatch_id: { type: 'string' },
            alighted_at: { type: 'string' },
            distance_traveled: { type: 'string' },
        },
        required: ['dispatch_id','distance_traveled']
    }
}

const AlightTripViaCodeSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Alight user using trip code.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            trip_code: { type: 'string' },
            alighted_at: { type: 'string' },
            offBoardDistance: { type: 'string' },
            
        },
        required: ['trip_code', 'alighted_at','offBoardDistance']
    }
}

const driveroffBoardViaIndexNumberSchema = {
    tags: ['Driver Application APIs'],
    summary: 'Offboard rider off trip via index number.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            index_number: { type: 'string' },
            dispatch_id: { type: 'string' },
            alighted_at: { type: 'string' },
            offBoardDistance: { type: 'string' }
        },
        required: ['index_number', 'alighted_at','dispatch_id','offBoardDistance']
    }
}

const rateServiceFuncSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Rate Service.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            rating: { type: 'string' },
            comment: { type: 'string' }
        },
        required: ['rating', 'comment']
    }
}

const checkRatingThresholdSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'check threshold.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const FetchDriverLocationSchema = {
    tags: ['Passenger Application APIs'],
    summary: 'Fetch driver location.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            disatchId: { type: 'string' },
        },
        required: ['disatchId']
    }
}



module.exports = {
    fetchDriverDispatchAllocationsSchema,
    fetchDispatchHistorySchema,
    startDispatchSchema,
    endDispatchSchema,
    fetchDriverAllocatedDispatchSchema,
    updateDriverLocationSchema,
    placeBookingSchema,
    cancelBookingSchema,
    fetchRoutesSchema,
    fetchOrganizationsSchema,
    fetchBookingsSchema,
    fetchBookingByIdSchema,
    passengerBoardTripSchema,
    passengerAlightTripSchema,
    driverOnboardViaCodeSchema,
    driverOnboardViaIndexNumberSchema,
    markBookingAsNoShowSchema,
    arriveAtStageSchema,
    updateDispatchStageDetailsSchema,
    AlightTripViaCodeSchema,
    driveroffBoardViaIndexNumberSchema,
    rateServiceFuncSchema,
    checkRatingThresholdSchema,
    FetchDriverLocationSchema
};

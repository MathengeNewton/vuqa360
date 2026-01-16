
const createRouteSchema = {
    tags: ['Maintenances'],
    summary: 'Create a new route',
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
            start_point: { type: 'string'},
            start_point_coordinates: { type: 'string'},            
            end_point: { type: 'string'},            
            vehicle_id: { type: 'string'},            
            agency_id: { type: 'string'},            
            end_point_coordinates: { type: 'string'},            
            estimate_length: { type: 'string'},            
            route_code: { type: 'string'},            
            route_type: { type: 'string'},            
        },
        required: ['start_point', 'end_point', 'agency_id','route_code','estimate_length', 'route_type']
    }
};

const updateRouteSchema = {
    tags: ['Maintenances'],
    summary: 'Update route details',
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
            id: { type: 'string', format: 'uuid' },
            start_point: { type: 'string', nullable: true },
            start_point_coordinates: { type: 'string', nullable: true },
            end_point: { type: 'string', nullable: true },
            end_point_coordinates: { type: 'string', nullable: true },
            vehicle_id: { type: 'string', nullable: true },
            agency_id: { type: 'string', nullable: true },
            route_code: { type: 'string', nullable: true },
            session: { type: 'string', enum:['INBOUND','OUTBOUND'],nullable: true },
            estimate_length: { type: 'string', nullable: true },
            status: { type: 'string', enum:['ACTIVE','INACTIVE'], nullable: true },            
        },
        required: ['id']
    }
};

const createVehicleSchema = {
    tags: ['Maintenances'],
    summary: 'Create vehicle',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body: {
        type: 'object',
        properties: {
            registration: { type: 'string' },
            capacity: { type: 'integer', minimum: 1 }, 
            fleet_number: { type: 'string' },
            driver_id: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'SUSPENDED', 'INACTIVE'] },
            ownership: { type: 'string', enum: ['OWNED', 'OUTSOURCED'] },
            fuel_type: { type: 'string', enum: ['PETROL', 'DIESEL', 'ELECTRIC'] },
            make: { type: 'string' },
            model: { type: 'string' },
            current_mileage: { type: 'number', format: 'double' },
            service_mileage: { type: 'number', format: 'double' },
            next_inspection: { type: 'string', format: 'date' },
            km_litre: { type: 'number', format: 'double' }
        },
        required: ['registration', 'capacity', 'fleet_number', 'status', 'ownership', 'fuel_type', 'make', 'model'],
    },
};


const updateVehicleSchema = {
    tags: ['Maintenances'],
    summary: 'Update vehicle',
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
            id: { type: 'string' },
            registration: { type: 'string' },
            capacity: { type: 'integer', minimum: 1 }, 
            fleet_number: { type: 'string' },
            driver_id: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'MAINTENANCE', 'SUSPENDED', 'INACTIVE'] },
            ownership: { type: 'string', enum: ['OWNED', 'OUTSOURCED'] },
            fuel_type: { type: 'string', enum: ['PETROL', 'DIESEL', 'ELECTRIC'] },
            make: { type: 'string' },
            model: { type: 'string' },
            current_mileage: { type: 'number'},
            service_mileage: { type: 'number' },
            next_inspection: { type: 'string'},
            km_litre: { type: 'number', format: 'double' }
        },
        required: ['id'],
    },
};

const activateDeactivateVehicleSchema = {
    tags: ['Maintenances'],
    summary: 'Activate/Deactivate Vehicle',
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
        required: ['id']
    }
};

const activateDeactivateDriverSchema = {
    tags: ['Maintenances'],
    summary: 'Activate/Deactivate Driver',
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
        required: ['id']
    }
};

const revokeDriverContractSchema = {
    tags: ['Maintenances'],
    summary: 'Revoke active driver contract',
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
            driver_id: { type: 'string', format: 'uuid' },
        },
        required: ['driver_id']
    }
};


const activateDeactivateRouteSchema = {
    tags: ['Maintenances'],
    summary: 'Activate/Deactivate route',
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
            id: { type: 'string', format: 'uuid' },
            status: { type: 'boolean' }
        },
        required: ['id', 'status']
    }
};

const createChargeSchema = {
    tags: ['Maintenances'],
    summary: 'Create a new charge',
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
            vehicleId: { type: 'string' },
            km_litre: { type: 'number' },
            cost_litre: { type: 'number' }, 
            charge_per_km: { type: 'number' }, 
            driver_cost_hr: { type: 'number' }, 
        },
        required: ['vehicleId', 'driver_cost_hr','charge_per_km','km_litre','cost_litre']
    }
};

const updateChargeSchema = {
    tags: ['Maintenances'],
    summary: 'Update charge details',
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
            id: { type: 'string', format: 'uuid' },
            capacity: { type: 'number' },
            vehicletype: { type: 'string' },
            ammount: { type: 'number' }, 
        },
        required: ['id']
    }
};

const createUserTypeSchema = {
    tags: ['Maintenances'],
    summary: 'Create a new user type',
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
            role: { type: 'string', enum: ['SUPERADMIN', 'ADMIN', 'TRANSPORT', 'ACCOUNTS', 'CAPADMIN', 'CAPAPPROVER', 'DRIVER', 'PASSENGER'] }
        },
        required: ['role']
    }
};

const updateUserTypeSchema = {
    tags: ['Maintenances'],
    summary: 'Update user type details',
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
            id: { type: 'string', format: 'uuid' },
            role: { type: 'string', enum: ['SUPERADMIN', 'ADMIN', 'TRANSPORT', 'ACCOUNTS', 'CAPADMIN', 'CAPAPPROVER', 'DRIVER', 'PASSENGER'], nullable: true }
        },
        required: ['id']
    }
};

const fetchRoutesSchema = {
    tags: ['Maintenances'],
    summary: 'Fetch Routes',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchChargesSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch Charges',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const fetchUserTypesSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch User Types',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const fetchVehiclesSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch vehicles',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const fetchAvailableVehiclesSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch Available vehicles',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params: {
        type: 'object',
        properties: {
            vehicle_id: { type: 'string'},
        }
    }
}

const fetchRouteSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch route details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchRouteBookingsSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch route bookings',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchRouteTripsSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch route trips',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchRouteStagesSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch route stages',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchDriversSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch drivers',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const createRouteStageSchema ={
    tags: ['Maintenances'],
    summary: 'Create route stages',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            name: { type: 'string'},
            routeId: { type: 'string'},
            coordinates: { type: 'string'},
            distance_from_source: { type: 'number'},
        },
        required: ['name', 'routeId', 'coordinates', 'distance_from_source']
    }
}
const fetchRouteStageSchema ={
    tags: ['Maintenances'],
    summary: 'Fetch stage',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },params:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const updateRouteStageSchema ={
    tags: ['Maintenances'],
    summary: 'Update route stages',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            id: { type: 'string'},
            name: { type: 'string'},
            distance_from_source: { type: 'number'},
        },
        required: ['id',]
    }
}

const createBulkVehiclesSchema ={
    tags: ['Maintenances'],
    summary: 'Bulk upload vehicles',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            file: { type: 'string'},
        },
        required: ['file']
    }
}

const fetchVehicleDetailsSchema = {
    tags: ['Maintenances'],
    summary: 'Fetch Vehicle details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    params:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchDriverDetailsSchema = {
    tags: ['Maintenances'],
    summary: 'Fetch Driver details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    params:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const fetchDriverContractsSchema = {
    tags: ['Maintenances'],
    summary: 'Fetch Driver contracts',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    params:{
        type: 'object',
        properties: {
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const createDriverContractsSchema = {
    tags: ['Maintenances'],
    summary: 'Create Driver contract',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            driver_id: { type: 'string'},
            type: { type: 'string',enum:['PARMANENT', 'TEMPOR'] },
            start_date: { type: 'string'},
            expiry_date: { type: 'string'},
        },
        required: ['driver_id','type','start_date','expiry_date']
    }
}

const createPassengerContractsSchema = {
    tags: ['Maintenances'],
    summary: 'Create Passenger contract',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            passenger_id: { type: 'string'},
            type: { type: 'string',enum:['PARMANENT', 'TEMPOR'] },
            start_date: { type: 'string'},
            expiry_date: { type: 'string'},
        },
        required: ['passenger_id','type','start_date','expiry_date']
    }
}

const updateDriverDetailsSchema = {
    tags: ['Maintenances'],
    summary: 'Update Driver details',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    body:{
        type: 'object',
        properties: {
            email: { type: 'string'},
            mobileNumber: { type: 'string'},
            username: { type: 'string'},
            id: { type: 'string'},
        },
        required: ['id']
    }
}


module.exports = {
    createRouteSchema,
    updateRouteSchema,
    activateDeactivateRouteSchema,
    createChargeSchema,
    updateChargeSchema,
    createUserTypeSchema,
    updateUserTypeSchema,
    fetchRoutesSchema,
    fetchChargesSchema,
    fetchUserTypesSchema,
    createVehicleSchema,
    fetchVehiclesSchema,
    fetchRouteSchema,
    fetchRouteBookingsSchema,
    fetchRouteTripsSchema,
    fetchRouteStagesSchema,
    createRouteStageSchema,
    createBulkVehiclesSchema,
    fetchDriversSchema,
    fetchVehicleDetailsSchema,
    updateVehicleSchema,
    activateDeactivateVehicleSchema,
    fetchDriverDetailsSchema,
    fetchDriverContractsSchema,
    createDriverContractsSchema,
    updateDriverDetailsSchema,
    activateDeactivateDriverSchema,
    revokeDriverContractSchema,
    createPassengerContractsSchema,
    fetchAvailableVehiclesSchema,
    fetchRouteStageSchema,
    updateRouteStageSchema
};

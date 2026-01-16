const createAgencySchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Create a new agency',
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
            name: { type: 'string', minLength: 3, maxLength: 255 },
            type: { type: 'string', enum: ['CAPACCOUNT', 'SUPERCAPACCOUNT'] },
            parentAgencyId: { type: 'string' }
        },
        required: ['name', 'type']
    }
};

const updateAgencySchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Update agency details',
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
            name: { type: 'string', minLength: 3, maxLength: 255, nullable: true },
            type: { type: 'string', enum: ['CAPACCOUNT', 'SUPERCAPACCOUNT'], nullable: true },
            route_type: { type: 'string', enum: ['security', 'regular'], nullable: true },
            parentAgencyId: { type: 'string', format: 'uuid', nullable: true },
            isActive: { type: 'boolean', nullable: true }
        }
    }
};

const toggleActiveSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: "Update Organisation's Status",
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
};

const readAgenciesSchema = {
    tags: ['Agency Management'],
    summary: 'Fetch all agencies with approvers',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
};

const readAgencyUsersSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency People',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const readAgencyAdminUsersSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency admins and approvers.',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const readAgencyAdminTariffsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency tariffs.',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const readAgencyTariffSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency tariff.',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const updateTariffSchema ={
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'update agency tariff.',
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
            id: { type: 'string'},
            vehicle_capacity: { type: 'number'},
            charge_per_km: { type: 'number'},
            fuel_cost: { type: 'string'},
        },
        required: ['id']
    }
}

const deleteTariffSchema ={
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'delete agency tariff.',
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
            id: { type: 'string'}
        },
        required: ['id']
    }
}



const readAgencyBookingsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency Bookings',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const readAgencyTripsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency Trips',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
}

const readAgencySchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Agency By ID',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
};

const readSubAgencySchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Nested Agency By ID',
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
            id: { type: 'string'},
        },
        required: ['id']
    }
};



const createAgencyUserSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Create agency users',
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
            email: { type: 'string', format: 'email' },
            username: { type: 'string' },
            index_no: { type: 'string' },
            mobileNumber: { type: 'string', pattern: '^[0-9]{10,15}$' },
            role: { 
                type: 'string',
                enum: ['CAPAPROVER', 'CAPADMIN'],
            },
            departmentId: { type: 'string' },
            agencyId: { type: 'string' },
            approverId: { type: 'string' }         
        },
        required: ['email', 'username','mobileNumber', 'role', 'agencyId']
    }
};

const createDepartmentSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Create Organization Department',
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
            agencyId: { type: 'string'},
            name: { type: 'string'},
        },
        required: ['agencyId', 'name']
    }
};

const fetchDepartmentsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Organization Department',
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
            agencyId: { type: 'string'},
        },
        required: ['agencyId']
    }
};

const fetchNestedOrganisationsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch CAP organisations under SUPERCAP Organisation.',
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
            agencyId: { type: 'string'},
        },
        required: ['agencyId']
    }
};

const fetchSupercapOrganisationsSchema = {
    tags: ['Agency Management'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Super CAP Organization.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

module.exports = {
    createAgencySchema,
    updateAgencySchema,
    toggleActiveSchema,
    readAgencySchema,
    readAgenciesSchema,
    readAgencyUsersSchema,
    createAgencyUserSchema,
    readAgencyBookingsSchema,
    readAgencyTripsSchema,
    createDepartmentSchema,
    fetchDepartmentsSchema,
    fetchNestedOrganisationsSchema,
    fetchSupercapOrganisationsSchema,
    readSubAgencySchema,
    readAgencyAdminUsersSchema,
    readAgencyAdminTariffsSchema,
    readAgencyTariffSchema,
    updateTariffSchema,
    deleteTariffSchema
};

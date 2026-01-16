
const registerSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Onboard an account.',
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
            email:  {type: 'string', format: 'email'},
            account_name:  {type: 'string'},
            username: {type: 'string'}
        },
        required:['email','account_name','username']
    }
};

const accountLoginSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Account login.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email','password']
    }
};

const accountToggle2faSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Toggle 2FA.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email','password']
    }
};

const getUserDataSchema ={
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Get User Data',
    body:{
        type: 'object',
        properties: {
            id:  {type: 'string'},
        },
        required:['id']
    }
};

const accountRegistrationSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Create New account',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email','password']
    }
}

const adminLoginSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'admin account login.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email','password']
    }
};

const accountActivateSchema ={
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'admin account login.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email']
    }
}

const getUserTypesSchema ={
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Get user types',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const recoverPasswordchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Admin trigger reset password functioality.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
        },
        required:['email']
    }
};

const change2FATypeSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['application/json'],
    summary: 'Change 2FA type for a user.',
    body: {
        type: 'object',
        properties: {
            userId: { type: 'string' },
            twofaType: { type: 'string', enum: ['authenticator', 'email', 'sms'] }
        },
        required: ['userId', 'twofaType']
    }
};

const fetchUserLogsSchema ={
    tags: ['Dashboard Authentication'],
    summary: 'Fetch user logs',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
};

const updateDashboardUserSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Update user details.',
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
                id: { type: 'string' },
                email: { type: 'string' },
                username: { type: 'string' },
                index_no: { type: 'string' },
                mobileNumber: { type: 'string' },
                contract_expiry: {type: 'string'},
                status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'PENDING_APPROVAL'] },
                account_type: { type: 'string', enum: ['SECURITY', 'REGULAR'] }, // Note: This is optional as it's not in your payload
                assignedAgencies: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            id: { type: 'string' },
                            name: { type: 'string' }
                        }
                    }
                },
                sys_roles: {
                    type: 'array'
                }
            },
        required:['id']
    }
};

const activateDeactivateUserAccountSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['application/json'],
    summary: 'Activate/deactivate user account.',
    body: {
        type: 'object',
        properties: {
            id: { type: 'string' }
        },
        required: ['id']
    }
};

const ActionActivateDeactivateUserAccountSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['application/json'],
    summary: 'Activate/deactivate user account.',
    body: {
        type: 'object',
        properties: {
            user_id: { type: 'string' },
            action: { type: 'string' },
        },
        required: ['user_id', 'action']
    }
};

const activateUserAccountSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['application/json'],
    summary: 'Activate user account.',
    body: {
        type: 'object',
        properties: {
            code: { type: 'string' }
        },
        required: ['code']
    }
};
const resetSelfPasswordSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['application/json'],
    summary: 'Reset user Password',
    body: {
        type: 'object',
        properties: {
            account: { type: 'string' },
        },
        required: ['account']
    }
};

const createAdminSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Create an admin account.',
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
            mobileNumber: { type: 'string', pattern: '^[0-9]{10,15}$' },
            role: { 
                type: 'string',
                enum: ['ADMIN', 'DISPATCH', 'ACCOUNTS'],
            },
            departmentId: { type: 'string' },
            agencyId: { type: 'string' },
            approverId: { type: 'string' }         
        },
        required: ['email', 'username','mobileNumber', 'role']
    }
};

const createBulkAdminsSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Upload and create bulk admin users.',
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
                email: { type: 'string', format: 'email' },
                username: { type: 'string' },
                mobileNumber: { type: 'string', pattern: '^[0-9]{10,15}$' },
                role: { 
                    type: 'string',
                    enum: ['ADMIN', 'DISPATCH', 'ACCOUNTS'],
                },
                departmentId: { type: 'string' },
                agencyId: { type: 'string' },
                approverId: { type: 'string' }         
            },
            required: ['email', 'username','mobileNumber', 'role']
        }
    }
};


const createCAPAdminSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Create CAP admin account.',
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
            password: { type: 'string' },
            mobileNumber: { type: 'string', pattern: '^[0-9]{10,15}$' },
            agencyId: { type: 'string' },
            organisationId: { type: 'string' },
            approverId: { type: 'string' },
            drivingLicensePhoto: { type: 'string', format: 'uri' },
            profilePhoto: { type: 'string', format: 'uri' }
        },
        required: ['email', 'username', 'password', 'organisationId']
    }
};

const fetchUserByCodeSchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch User by code.',
    body: {
        type: 'object',
        properties: {
            code: { type: 'string' }
        },
        required: ['code']
    }
}

const userDeassignAgencySchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Deassign user from agency.',
    body: {
        type: 'object',
        properties: {
            userId: { type: 'string' },
            agencyId: { type: 'string' }
        },
        required: ['userId', 'agencyId']    
    }
};

const userAssignAgencySchema = {
    tags: ['Dashboard Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Assign user to agency.',
    body: {
        type: 'object',
        properties: {
            userId: { type: 'string' },
            agencyId: { type: 'string' }
        },
        required: ['userId', 'agencyId']    
    }
};

module.exports = {  
    registerSchema,
    accountLoginSchema,
    adminLoginSchema,
    recoverPasswordchema,
    accountToggle2faSchema,
    getUserDataSchema,
    updateDashboardUserSchema,
    fetchUserByCodeSchema,
    createBulkAdminsSchema,
    change2FATypeSchema,
    activateUserAccountSchema,
    accountRegistrationSchema,
    createAdminSchema,
    fetchUserLogsSchema,
    resetSelfPasswordSchema,
    createCAPAdminSchema,
    accountActivateSchema,
    getUserTypesSchema,
    activateDeactivateUserAccountSchema,
    userDeassignAgencySchema,
    ActionActivateDeactivateUserAccountSchema,
    userAssignAgencySchema
};

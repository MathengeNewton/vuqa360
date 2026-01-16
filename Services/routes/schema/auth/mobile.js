
const registerSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Register Mobile User.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            first_name:  {type: 'string'},
            last_name:  {type: 'string'},
            mobileNumber:  {type: 'string'},
            role:  {type: 'string', enum: ['DRIVER', 'PASSENGER'] },
            agencyId:  {type: 'string'},
            index_no:  {type: 'string'},
            profilePhoto:  {type: 'string'},
            contract_expiry: { type: 'string', format: 'date' }
        },
        required:['email','first_name','last_name','role','mobileNumber']
    }
};

const actionAccountSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Action Account Schema.',
    body:{
        type: 'object',
        properties: {
            user_id:  {type: 'string', format: 'uuid'},
            status:  {type: 'string'},
        },
        required:['user_id','status']
    }
};




const loginSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Mobile users Login.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
            password:  {type: 'string'},
        },
        required:['email','password']
    }
};

const fetchProfileSchema ={
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Account Profile.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
}

const updateProfileSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Modify Account Profile details.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            username:  {type: 'string'},
            email:  {type: 'string'},
            mobileNumber:  {type: 'string'},
        }
    }
}

const registerDeviceSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Register device.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            token:  {type: 'string'},
        },
        required:['token']
    }
}



const resetPasswordSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Reset password.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },body:{
        type: 'object',
        properties: {
            password:  {type: 'string'},
        },
        required:['password']
    }
};

const recoverPasswordSchema = {
    tags: ['Mobile Authentication'],
    consumes: ['multipart/form-data'],
    summary: 'Recover account.',
    body:{
        type: 'object',
        properties: {
            email:  {type: 'string', format: 'email'},
        },
        required:['email']
    }
};


module.exports = {  
    loginSchema,
    resetPasswordSchema,
    recoverPasswordSchema,
    registerSchema,
    fetchProfileSchema,
    registerDeviceSchema,
    actionAccountSchema,
    updateProfileSchema
};

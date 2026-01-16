
const assignMenusSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Assign dashboard menus.',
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
            roleId:  {type: 'string' },
            menuItemId:  {type: 'string'}
        },
        required:['roleId','menuItemId']
    }
};

const deassignMenusSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Deassign dashboard menus.',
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
            roleId:  {type: 'string' },
            menuItemId:  {type: 'string'}
        },
        required:['roleId','menuItemId']
    }
};

const fetchDashboardDataSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch super admin Dashboard data.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchDispatchdDataSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Dispatch user Dashboard data.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

const fetchAccountsDataSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch Accounts user Dashboard data.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};


const fetchSystemUsersSchema = {
    tags: ['Dashboard Data'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch all system users.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};


module.exports = {  
    assignMenusSchema,
    deassignMenusSchema,
    fetchDashboardDataSchema,
    fetchSystemUsersSchema,
    fetchDispatchdDataSchema,
    fetchAccountsDataSchema
};



const fetchUserLogsSchema = {
    tags: ['Profile Data'],
    consumes: ['multipart/form-data'],
    summary: 'Fetch user logs.',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    }
};

module.exports = {  
    fetchUserLogsSchema
};

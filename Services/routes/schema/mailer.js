
    const readTemplatesSchema = {
        tags: ['Email Templates'],
        consumes: ['multipart/form-data'],
        summary: 'Retreive email template types.',
        headers: {
            type: 'object',
            properties: {
                'x-api-key': { type: 'string' },
            },
            required: ['x-api-key'],
        }
    };

    const adminReadTemplatesSchema = {
        tags: ['Email Templates'],
        consumes: ['multipart/form-data'],
        summary: 'Retreive email template types.',
        headers: {
            type: 'object',
            properties: {
                'Authorization': { type: 'string' },
            },
            required: ['Authorization'],
        }
    };

    const sendMailsSchema = {
        tags: ['Send Email'],
        consumes: ['multipart/form-data'],
        summary: 'Send Emails.',
        
        headers: {
            type: 'object',
            properties: {
                'x-api-key': { type: 'string' },
            },
            required: ['x-api-key'],
        },
        body:{
            type: 'object',
            properties: {
                email:  {type: 'string', format: 'email'},
                first_name:  {type: 'string'},
                last_name: {type: 'string'},
                business_name: {type: 'string'},
                phone_number : {type: 'string'},
                location : {type: 'string'},
                outreach_channel : {type: 'string'},
                template : {type: 'string'},
            },
            required:['email','first_name', 'phone_number']
        }
    };

    const createEmailTemplateSchema = {
        tags: ['Email Templates'],
        consumes: ['multipart/form-data'],
        summary: 'Admin create email templates.',        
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
                name:  {type: 'string'},
                subject:  {type: 'string'},
                html_content: {type: 'string'}                
            },
            required:['name','subject','html_content']
        }
    };

    const sfaRequestForDemoSchema = {
        tags: ['send email'],
        consumes: ['multipart/form-data'],
        summary: 'sfa request demo mail request',        
        headers: {
            type: 'object',
            properties: {
                'x-api-key': { type: 'string' },
            },
            required: ['x-api-key'],
        },
        body:{
            type: 'object',
            properties: {
                email: {type: 'string',format:'email'},
                accountName :{type: 'string'},
                business_name :{type: 'string'},
                best_time :{type: 'string'},
                channel :{type: 'string'},
                phone :{type: 'string'},
                location :{type: 'string'},
                features :{type: 'string'}                
            },
            required:['email','accountName','phone']
        }
    }

    const cmContactsSchema = {
        tags: ['send email'],
        consumes: ['multipart/form-data'],
        summary: 'Cloud Message contacts us mail request',        
        headers: {
            type: 'object',
            properties: {
                'x-api-key': { type: 'string' },
            },
            required: ['x-api-key'],
        },
        body:{
            type: 'object',
            properties: {
                email: {type: 'string',format:'email'},
                name :{type: 'string'},
                business_name :{type: 'string'},
                best_time :{type: 'string'},
                phone :{type: 'string'},
                industry :{type: 'string'},           
                message :{type: 'string'}           
            },
            required:['email','name','phone','message']
        }
    }

    const sfaRequestForPricingSchema ={
        tags: ['send email'],
        consumes: ['multipart/form-data'],
        summary: 'sfa request pricing mail request',        
        headers: {
            type: 'object',
            properties: {
                'x-api-key': { type: 'string' },
            },
            required: ['x-api-key'],
        },
        body:{
            type: 'object',
            properties: {
                email: {type: 'string',format:'email'},
                accountName :{type: 'string'},
                business_name :{type: 'string'},
                best_time :{type: 'string'},
                channel :{type: 'string'},
                phone :{type: 'string'},
                location :{type: 'string'},
                features :{type: 'string'}                
            },
            required:['email','accountName','phone']
        }
    }


module.exports = { 
    readTemplatesSchema, 
    sendMailsSchema,
    createEmailTemplateSchema,
    adminReadTemplatesSchema,
    sfaRequestForDemoSchema,
    sfaRequestForPricingSchema,
    cmContactsSchema
};

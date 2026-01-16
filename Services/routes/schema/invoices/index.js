const { required } = require("joi");

const fetchInvoicesSchema = {
    tags: ['Invoices'],
    summary: 'Fetch all invoices',
    headers: {
        type: 'object',
        properties: {
            'Authorization': { type: 'string' },
        },
        required: ['Authorization'],
    },
    query: {
        type: 'object',
        properties: {
            userId: { type: 'string', format: 'uuid' },
            status: { type: 'string' },
            from: { type: 'string', format: 'date-time' },
            to: { type: 'string', format: 'date-time' }
        },
        additionalProperties: true
    }
};

const fetchInvoiceByIdSchema = {
    tags: ['Invoices'],
    summary: 'Fetch invoice by ID',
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

const createInvoiceSchema = {
    tags: ['Invoices'],
    summary: 'Create a new invoice',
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
            agency_id: { type: 'string' },            
            from: { type: 'string' },
            to: { type: 'string' },
            invoice_id: { type: 'string' },
            routeType: { type: 'string' }
        },
        required: ['agency_id', 'from', 'to', 'routeType']
    }
};

const createStatementSchema = {
    tags: ['Invoices'],
    summary: 'Generate statement and send via email.',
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
            email: { type: 'string' },            
            statementId: { type: 'string' },
            type: { type: 'string' }
        }, required: ['email', 'statementId', 'type']
    }
};

const updateInvoiceSchema = {
    tags: ['Invoices'],
    summary: 'Update invoice with unbilled trips.',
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
            invoice_id: { type: 'string' },  
        },
        required: ['invoice_id']
    }
};

const deleteInvoiceStatusSchema = {
    tags: ['Invoices'],
    summary: 'Delete invoice status',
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
        },
        required: ['id']
    }
};

const updateInvoiceStatusSchema = {
    tags: ['Invoices'],
    summary: 'Update invoice status',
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
            status: { type: 'string' }
        },
        required: ['id', 'status']
    }
};

module.exports = {
    fetchInvoicesSchema,
    fetchInvoiceByIdSchema,
    createInvoiceSchema,
    updateInvoiceStatusSchema,
    updateInvoiceSchema,
    createStatementSchema,
    deleteInvoiceStatusSchema
};
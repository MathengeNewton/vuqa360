const { InvoicesHandler } = require('../../controllers/handler/invoices/index');
const {
    fetchInvoicesSchema,
    fetchInvoiceByIdSchema,
    createInvoiceSchema,
    updateInvoiceStatusSchema,
    deleteInvoiceStatusSchema
} = require('../schema/invoices/index');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function InvoiceRoutes(fastify, options, done) {
    const invoicesHandler = new InvoicesHandler();

    const fetchAllInvoices = {
        schema: fetchInvoicesSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.readInvoices
    };

    const fetchInvoiceById = {
        schema: fetchInvoiceByIdSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.readInvoiceById
    };

    const createInvoice = {
        schema: createInvoiceSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.createInvoice
    };  

    const updateInvoiceStatus = {
        schema: updateInvoiceStatusSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.updateInvoiceStatus
    };

    const deleteInvoice = {
        schema: deleteInvoiceStatusSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.deleteInvoice
    };

    fastify.get('/', fetchAllInvoices);
    fastify.get('/:id', fetchInvoiceById);
    fastify.post('/generate', createInvoice);
    fastify.post('/delete', deleteInvoice);
    fastify.post('/update-status', updateInvoiceStatus);

    done();
}

module.exports = InvoiceRoutes;
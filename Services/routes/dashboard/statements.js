const { InvoicesHandler } = require('../../controllers/handler/invoices/index');
const {
    fetchInvoicesSchema,
    createStatementSchema,
    createInvoiceSchema,
    updateInvoiceStatusSchema
} = require('../schema/invoices/index');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

function StatementRoutes(fastify, options, done) {
    const invoicesHandler = new InvoicesHandler();

    const fetchAllInvoices = {
        schema: fetchInvoicesSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.readInvoices
    };  

    const createInvoice = {
        schema: createStatementSchema,
        preHandler: verifyAdmin,
        handler: invoicesHandler.createStatement(fastify)
    };  

  

    fastify.get('/', fetchAllInvoices);
    fastify.post('/generate', createInvoice);

    done();
}

module.exports = StatementRoutes;
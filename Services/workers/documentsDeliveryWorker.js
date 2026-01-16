const fp = require('fastify-plugin');
const { Worker } = require('bullmq');
const { DateTime } = require('luxon');
const { generateStatementExcel } = require('./services/statementService');
const { generateInvoicePDF } = require('./services/invoicePdfService');
const { nodeMailer } = require('../utils/nodeMailer'); 
const { SentryErrorLogging } = require('../utils/exceptionHandler');

/**
 * Invoice & Statement Generation Worker
 */
async function documentGenerationWorker(fastify, options) {
    fastify.log.info('🚀 Initializing Document Generation Worker...');

    const QUEUE_NAME = 'documentGenerationQueue';

    fastify.log.info(`📊 Setting up BullMQ Worker for ${QUEUE_NAME}`);
    
    // --- REMOVED: Nodemailer transporter creation ---
    // We will now use your central nodeMailer helper

    const worker = new Worker(
        QUEUE_NAME, 
        async job => {
            const { id, email, documentType } = job.data;
            fastify.log.info(`🔄 [Job ${job.id}] Started processing document: ${documentType} for Invoice ID: ${id}`);

            if (!id || !email || !documentType) {
                throw new Error(`Invalid job data. Missing id, email, or documentType. Job ID: ${job.id}`);
            }

            const invoice = await fastify.prisma.invoice.findUnique({
                where: { id: id },
                select: { periodStart: true, periodEnd: true, invoiceNumber: true }
            });

            if (!invoice) {
                throw new Error(`Invoice not found: ${id}. Job ID: ${job.id}`);
            }
            
            const startDate = DateTime.fromJSDate(invoice.periodStart).toFormat('dd/MM/yyyy');
            const endDate = DateTime.fromJSDate(invoice.periodEnd).toFormat('dd/MM/yyyy');

            let fileBuffer;
            let filename;
            let contentType;
            let emailSubject;
            let emailBody;

            if (documentType.toLowerCase() === 'invoice') {
                fastify.log.info(`📄 [Job ${job.id}] Generating full invoice PDF...`);                
                fileBuffer = await generateInvoicePDF(id);

                filename = `Invoice_${invoice.invoiceNumber}.pdf`;
                contentType = 'application/pdf';
                emailSubject = `Invoice ${invoice.invoiceNumber} for ${startDate} - ${endDate}`;
                emailBody = `Please find your attached invoice (${invoice.invoiceNumber}) for the period ${startDate} to ${endDate}.`;

            } else if (documentType.toLowerCase() === 'statement') {
                fastify.log.info(`📄 [Job ${job.id}] Generating statement Excel...`);
                
                fileBuffer = await generateStatementExcel(id); // Assuming this is from statementService
                filename = `Statement_${invoice.invoiceNumber}_${startDate}_to_${endDate}.xlsx`;
                contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
                emailSubject = `Invoice Statement for ${startDate} - ${endDate}`;
                emailBody = `Please find your attached invoice statement for the period ${startDate} to ${endDate}.`;

            } else {
                throw new Error(`Unknown documentType: ${documentType}. Job ID: ${job.id}`);
            }

            fastify.log.info(`✅ [Job ${job.id}] File generation complete. Size: ${fileBuffer.length} bytes.`);
            fastify.log.info(`📧 [Job ${job.id}] Sending email to ${email}...`);

            // --- 2. Send the email using your existing nodeMailer helper ---
            try {
                 await nodeMailer(
                    email,
                    emailSubject,
                    `<p>${emailBody}</p>`,
                    [
                        {
                            filename: filename,
                            content: fileBuffer,
                            contentType: contentType
                        }
                    ]
                );
                
                fastify.log.info(`✅ [Job ${job.id}] Email sent successfully to ${email}.`);

            } catch (emailError) {
                fastify.log.error(`💥 [Job ${job.id}] Failed to send email to ${email}: ${emailError.message}`);
                SentryErrorLogging(emailError); // Log to Sentry
                throw new Error(`Failed to send email: ${emailError.message}`); // Make the job fail and retry
            }
            
            return { emailSentTo: email, documentType, filename };
        },
        {
            connection: fastify.queues.connection,
            concurrency: 5 
        }
    );

    // --- Worker Event Listeners ---
    worker.on('completed', (job, result) => {
        fastify.log.info(`✨ [Job ${job.id}] Completed successfully! Result: ${JSON.stringify(result)}`);
        fastify.log.info(`📊 [Job ${job.id}] Processing time: ${Date.now() - job.timestamp}ms`);
    });

    worker.on('ready', () => {
        fastify.log.info(`🟢 Worker (${QUEUE_NAME}) is ready and listening for jobs`);
    });

    worker.on('failed', (job, err) => {
        fastify.log.error(`💥 [Job ${job.id}] Failed with error: ${err.message}`);
        fastify.log.error(`🔍 [Job ${job.id}] Stack trace:`, err.stack);
    });

    worker.on('active', job => {
        fastify.log.info(`▶️ [Job ${job.id}] Started processing (Type: ${job.data.documentType})`);
    });

    worker.on('stalled', jobId => {
        fastify.log.warn(`⚠️ Job ${jobId} has stalled`);
    });

    // Handle graceful shutdown
    fastify.addHook('onClose', async () => {
        fastify.log.info(`⚫ Worker (${QUEUE_NAME}) shutting down...`);
        await worker.close();
        // --- REMOVED: transporter.close() ---
    });
}

module.exports = fp(documentGenerationWorker, {
    name: 'document-generation-worker',
    dependencies: ['fastify-prisma-client', '@fastify/redis', 'fastify-queues']
});


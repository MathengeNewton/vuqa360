const cron = require('node-cron');
const { uploadBulkVehicles } = require('./jobFunctions/bulkVehicleUpload');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const csvtojson = require('csvtojson');
const { Buffer } = require('buffer');

let runningJob = false;

const fileJobs = (prisma) => {
    cron.schedule('* * * * *', async () => {
        console.log('File uploader job');

        if (runningJob) {
            console.log('**** Skipping execution, another process already in progress ****');
            return;
        }
        runningJob = true;

        try {
            // Fetch pending jobs from JobQueue
            const pendingJobs = await prisma.jobQueue.findMany({
                where: {
                    status: 'pending',
                    retryAttempts: {
                        lt: 5
                    }
                }
            });

            for (const pendingJob of pendingJobs) {
                try {
                    if (pendingJob.description.includes('vehicles')) {
                        const csvData = Buffer.from(pendingJob.file, 'base64').toString('utf-8');
                        const vehicles = await csvtojson().fromString(csvData);
                        await uploadBulkVehicles(prisma, vehicles);
                        await prisma.jobQueue.update({
                            where: { id: pendingJob.id },
                            data: {
                                status: 'completed',
                                updatedAt: new Date()
                            }
                        });

                        console.log(`Job ID ${pendingJob.id} processed successfully.`);
                    }
                } catch (sendError) {
                    console.error('Error processing job:', sendError);
                    SentryErrorLogging(sendError);

                    // Update job status to failed and increment retry attempts
                    await prisma.jobQueue.update({
                        where: { id: pendingJob.id },
                        data: {
                            status: 'failed',
                            retryAttempts: {
                                increment: 1
                            }
                        }
                    });
                }
            }
        } catch (error) {
            console.error('Error processing file upload jobs.', error);
            SentryErrorLogging(error);
        } finally {
            runningJob = false;
        }
    });
};

module.exports = { fileJobs };

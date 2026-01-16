// cronjobs/checkDriverContract.js
const cron = require('node-cron');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { queueMail } = require('../utils/Queues');
const { driverContractExpiryEmailTemplate } = require('../mails/driverContractRenewal');

let isProcessingRecord = false;
const now = new Date();

const checkDriverContract = (prisma) => {
    cron.schedule('* * * * *', async () => {
        console.log('Running cron job to check Driver contracts');
        if (isSendingEmails) {
            console.log('****skipping this execution****');
            return;
        }
        isSendingEmails = true;
        try {
            const expiredContracts = await prisma.DriverContract.findMany({
                where: {
                    status: 'ACTIVE',
                    expiry_date: {
                        lt: now,
                    },
                }
            });
            for (const contract of expiredContracts) {
                try {
                    const user = await prisma.user.findMany({
                        where:{
                            id: contract.userId
                        }
                    })
                    
                    const mailTemplate = driverContractExpiryEmailTemplate();
                    await queueMail(req.prisma, 'Account Expiry.', emailLowered, mailTemplate);
                    await prisma.DriverContract.update({
                        where: { id: expiredContracts.id },
                        data: {
                            status: 'EXPIRED',
                            updated_at: new Date()
                        }
                    });
                    console.error('****driver contract details updated****');
                } catch (sendError) {
                    console.error('Error sending email:', sendError);
                    SentryErrorLogging(sendError);
                }
            }
        } catch (error) {
            console.error('Error fetching emails from queue:', error);
            SentryErrorLogging(error);
        } finally {
            isProcessingRecord = false;
        }
    });
};

module.exports = { checkDriverContract };

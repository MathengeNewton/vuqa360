// cronjobs/sendmails.js
const cron = require('node-cron');
const { nodeMailer } = require('../utils/nodeMailer');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

let isSendingEmails = false; // Flag to track if emails are currently being sent

const sendMails = (prisma) => {
    cron.schedule('* * * * *', async () => {
        console.log('Running cron job to send emails');
        if (isSendingEmails) {
            console.log('****skipping this execution****');
            return;
        }
        isSendingEmails = true;
        try {
            const pendingEmails = await prisma.emailQueue.findMany({
                where: {
                    status: 'pending',
                    // sentAttempts: {
                    //     lt: 10
                    // }
                }
            });
            // console.log("pendingEmails", pendingEmails)
            for (const email of pendingEmails) {
                try {
                    const emailSent = await nodeMailer(email.recipient, email.subject, email.body);
                    if (emailSent) {
                        await prisma.emailQueue.update({
                            where: { id: email.id },
                            data: {
                                status: 'sent',
                                sentAt: new Date(),
                                sentAttempts: email.sentAttempts + 1
                            }
                        });
                    } else {
                        await prisma.emailQueue.update({
                            where: { id: email.id },
                            data: {
                                sentAttempts: email.sentAttempts + 1
                            }
                        });
                    }
                } catch (sendError) {
                    console.error('Error sending email:', sendError);
                    SentryErrorLogging(sendError);
                }
            }
        } catch (error) {
            console.error('Error fetching emails from queue:', error);
            SentryErrorLogging(error);
        } finally {
            isSendingEmails = false;
        }
    });
};

module.exports = { sendMails };
const cron = require('node-cron');
const { SentryErrorLogging } = require('../utils/exceptionHandler');
const {sendSms} = require('../utils/sendSMS')

const sendPendingSMS = async (prisma) => {
    console.log('Running cron job to send SMS messages');
    
    try {
        // Fetch all pending SMS messages
        const pendingMessages = await prisma.shortMessagesQueue.findMany({
            where: {
                status: 'pending',
            },
        });

        console.log(`Found ${pendingMessages.length} pending SMS messages`);

        for (const message of pendingMessages) {
            try {
                console.log(`Sending SMS to ${message.phoneNumber}: ${message.message}`);
                const sendSMS = await sendSms(message.phoneNumber, message.message);
                if(sendSMS.status === 200){
                    await prisma.shortMessagesQueue.update({
                        where: { id: message.id },
                        data: {
                            status: 'sent',
                            sentAt: new Date(),
                            sentAttempts: message.sentAttempts + 1,
                            updatedAt: new Date(),
                        },
                    });    
                    console.log(`SMS to ${message.phoneNumber} sent successfully.`);
                }else{
                    await prisma.shortMessagesQueue.update({
                        where: { id: message.id },
                        data: {
                            sentAttempts: message.sentAttempts + 1,
                            updatedAt: new Date(),
                        },
                    });
                    
                    console.error(`Failed to send SMS to user`);
                }
                
            } catch (err) {
                SentryErrorLogging(err);
                console.error(`Failed to send SMS to ${message.phoneNumber}:`, err);

                // If sending fails, update the attempt count and log the error
                await prisma.shortMessagesQueue.update({
                    where: { id: message.id },
                    data: {
                        sentAttempts: message.sentAttempts + 1,
                        updatedAt: new Date(),
                    },
                });
            }
        }
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error processing SMS queue:', error);
    }
};

const scheduleSMSDelivery = (prisma) => {
    cron.schedule('* * * * *', async () => {
        await sendPendingSMS(prisma);
    });
};

module.exports = { scheduleSMSDelivery };

const { SentryErrorLogging } = require('../utils/exceptionHandler');
const { sendNotification } = require('../utils/sendNotifications');

let isSendingNotifications = false; // Flag to track if notifications are currently being sent

const sendNotificationsJob = async (fastify) => {
        console.log('Running cron job to send notifications');
        if (isSendingNotifications) {
            console.log('****skipping this execution****');
            return;
        }
        isSendingNotifications = true;
        try {
            const pendingNotifications = await fastify.prisma.NotificationQueue.findMany({
                where: {
                    status: 'pending',
                    sentAttempts: {
                        lt: 5
                    }
                }
            });

            for (const notification of pendingNotifications) {
                try {
                    console.log(notification)
                    const response = sendNotification(fastify,notification.token, notification.title, notification.message)

                    if (response) {
                        await fastify.prisma.notificationQueue.update({
                            where: { id: notification.id },
                            data: {
                                status: 'sent',
                                confirmation: response.name,
                                sentAt: new Date(),
                                sentAttempts: notification.sentAttempts + 1
                            }
                        });
                    } else {
                        await fastify.prisma.notificationQueue.update({
                            where: { id: notification.id },
                            data: {
                                sentAttempts: notification.sentAttempts + 1
                            }
                        });
                    }
                } catch (sendError) {
                    console.error('Error sending notification:', sendError);
                    SentryErrorLogging(sendError);
                }
            }
        } catch (error) {
            console.error('Error fetching notifications from queue:', error);
            SentryErrorLogging(error);
        } finally {
            isSendingNotifications = false;
        }
};

module.exports = { sendNotificationsJob };

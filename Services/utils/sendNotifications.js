// utils/sendNotifications.js
const { SentryErrorLogging } = require('./exceptionHandler');
const sendNotification = async (fastify, tokenId, title, message, priority = 'normal') => {
    try {
        if (!tokenId) {
            throw new Error('Token ID is required to send a notification');
        }

        const notification = {
            notification: {
                title: title,
                body: message,
            },
            android: {
                priority: priority
            },
            token: tokenId,
        };

        const response = await fastify.firebaseAdmin.messaging().send(notification);
        return response;
    } catch (e) {
        console.error('Error sending notification:', e);

        // Log to Sentry or handle the error
        if (SentryErrorLogging) {
            SentryErrorLogging(e);
        }

        return false;
    }
};


module.exports = { sendNotification };
// utils/Queues.js
const { SentryErrorLogging } = require('./exceptionHandler');


const queueMail = async (prisma, emailDescription, email, body) => {
    try {
        const emailDesc = `${emailDescription} - ${email}`;

        await prisma.emailQueue.create({
            data: {
                emailDescription: emailDesc,
                recipient: email,
                subject: emailDescription,
                body: body,
                status: 'pending',
                createdAt: new Date(),
            }
        });

        console.log(`Queued Email - To: ${email}, Subject: ${emailDescription}`);
        return true;
    } catch (error) {
        console.error('Error queuing email:', error);
        SentryErrorLogging(error);
        return false;
    }
};

const queueFirebaseNotifications = async (prisma, title, message, token) => {
    try {

        await prisma.NotificationQueue.create({
            data: {
                title: title,
                message: message,
                token: token,
                status: 'pending',
                createdAt: new Date(),
            }
        });

        console.log(`Queued Notification - To: ${token}`);
        return true;
    } catch (error) {
        console.error('Error queuing email:', error);
        SentryErrorLogging(error);
        return false;
    }
};

module.exports = { queueMail, queueFirebaseNotifications };

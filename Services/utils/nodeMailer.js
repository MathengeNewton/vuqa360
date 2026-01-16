const { SentryErrorLogging } = require('./exceptionHandler');
const nodemailer = require('nodemailer');
const mailHost = process.env.SMTP_HOST;
const mailUser = process.env.SMTP_USER;
const mailUserEmail = process.env.SMTP_USER_EMAIL;
const mailPass =  process.env.SMTP_MAIL_API_KEY;
const mailPort =  process.env.SMTP_PORT;

const transporter = nodemailer.createTransport({
    host: mailHost, 
    port: mailPort, 
    auth: {        
        user: mailUser, 
        pass: mailPass
    }   
});

// MODIFIED: Added a fourth optional 'attachments' parameter
const nodeMailer = async (mailto, mailSubject, htmlBody, attachments = null) => {
    try {
        console.log(`Sending email to: ${mailto}, Subject: ${mailSubject}`);

        // Build the mail options object
        const mailOptions = {
            from: mailUserEmail,
            to: mailto,
            subject: mailSubject,
            html: htmlBody
        };
        
        if (attachments) {
            mailOptions.attachments = attachments;
        }

        await transporter.sendMail(mailOptions);
        
        console.log(`Email successfully sent to: ${mailto}`);
        return true;
    } catch (e) {
        console.error(e);
        SentryErrorLogging(e);
        return false;
    }
};

module.exports = { nodeMailer };
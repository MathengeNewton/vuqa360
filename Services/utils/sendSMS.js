const axios = require('axios');
const api_key = process.env.CM_API_KEY;
const api_url = process.env.CM_API_URL;
const sender_id = process.env.CM_SENDER_ID;
const { SentryErrorLogging } = require('./exceptionHandler');

const sendSms = async ({ phoneNumber, message }) => {
    try {
        const response = await axios.post(
            api_url, 
            {
                recipient: phoneNumber,
                message: message,
                sender_id: sender_id
            },
            {
                headers: {
                    apiKey: api_key,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log("response", response);
        if (response.status === 200) {
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.log(`Error sending SMS: ${error}`);
        SentryErrorLogging(error);
        return false;
    }
};


module.exports = {
    sendSms 
}

const MorningRegularBookingEmail = (username,  stageName, trip_date, booking_number) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Today's Booking Confirmation</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f9f9f9;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #ffffff;
                    border-radius: 5px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                .header {
                    text-align: center;
                    color: #007bff;
                    margin-bottom: 20px;
                }
                .content {
                    color: #333333;
                    margin-bottom: 20px;
                }
                .footer {
                    text-align: center;
                    color: #888888;
                    font-size: 12px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>Hello ${username},</h2>
                </div>
                <div class="content">
                    <p>Your <strong>Morning </strong>trip for ${trip_date} have been created.<p>
                    <p>Here are the details:</p>
                    <ul>
                        <li><strong>Stage Name:</strong> ${stageName}</li>
                        <li><strong>Booking Number:</strong> ${booking_number}</li>
                    </ul>
                    <p>Thank you for choosing us for your commute!</p>
                    <p>We guarantee a smooth and comfortable journey to and from your destination.</p><br/>
                    <p>If you have any questions, feel free to contact our support team. We're always here to help!</p>
                </div>
               
            </div>
        </body>
        </html>
    `;
};

const EveningRegularBookingEmail = (username,  stageName,trip_date, booking_number) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Today's Booking Confirmation</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f9f9f9;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #ffffff;
                    border-radius: 5px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                .header {
                    text-align: center;
                    color: #007bff;
                    margin-bottom: 20px;
                }
                .content {
                    color: #333333;
                    margin-bottom: 20px;
                }
                .footer {
                    text-align: center;
                    color: #888888;
                    font-size: 12px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>Hello ${username},</h2>
                </div>
                <div class="content">
                    <p>Your <strong>Evening</strong> trip for ${trip_date} have been created.</p>
                    <p> Here are the details:</p>
                    <ul>
                        <li><strong>Stage Name:</strong> ${stageName}</li>
                        <li><strong>Booking Number:</strong> ${booking_number}</li>
                    </ul>
                    <p>Thank you for choosing us for your commute!</p>
                    <p>We guarantee a smooth and comfortable journey to and from your destination.</p><br/>
                    <p>If you have any questions, feel free to contact our support team. We're always here to help!</p>
                </div>
                
            </div>
        </body>
        </html>
    `;
};

const SecurityBookingEmail = (username,  stageName, booking_number,trip_date) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Security Booking Confirmation</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f9f9f9;
                }
                .container {
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #ffffff;
                    border-radius: 5px;
                    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                }
                .header {
                    text-align: center;
                    color: #d32f2f;
                    margin-bottom: 20px;
                }
                .content {
                    color: #333333;
                    margin-bottom: 20px;
                }
                .footer {
                    text-align: center;
                    color: #888888;
                    font-size: 12px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>Hello, ${username}!</h2>
                </div>
                <div class="content">
                    <p> Booking Confirmed.</p>
                    <p>Details:</p>
                    <ul>
                        <li><strong>Booking Number:</strong> ${booking_number}</li>
                        <li><strong>Stage Name:</strong> ${stageName}</li>
                        <li><strong>Date:</strong> ${trip_date}</li>
                    </ul>
                </div>
               
            </div>
        </body>
        </html>
    `;
};


module.exports = { MorningRegularBookingEmail, EveningRegularBookingEmail, SecurityBookingEmail }

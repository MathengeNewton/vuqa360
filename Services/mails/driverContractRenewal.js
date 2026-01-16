


const driverContractExpiryEmailTemplate = () => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Driver Account Expiry. </title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f6f6f6;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #ffffff;
            border-radius: 5px;
            box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
        }
        .logo {
            text-align: center;
            margin-bottom: 20px;
        }
        .logo img {
            max-width: 200px;
        }
        .content {
            margin-bottom: 30px;
            color: #333333;
        }
        .button {
            display: inline-block;
            padding: 10px 20px;
            background-color: #007bff;
            color: #ffffff;
            text-decoration: none;
            border-radius: 5px;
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
        <div class="logo">
            <img src="https://sidewaystoursandcarhire.com/images/logo.png" alt="Company Logo">
        </div>
        <div class="content">
            <h2>Contract Expiry Notification.</h2>
            <p>Your driver contract with Sideways tours and car hire is no longer valid as of today.</p>
            <p>Contact sideways admin for more information on renewal.</p>
        </div>
       
    </div>
</body>
</html>
    `
};



module.exports = { driverContractExpiryEmailTemplate }


const registerAdminAccountEmail = (username, email, password) => {

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Management: Welcome to Our Platform</title>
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
                    <h2>Welcome, <span style="color: #007bff;">${username}</span>!</h2>
                    <p>Welcome to our system administration platform!</p>
                    <p>We're delighted to have you join our team of system administrators.</p>
                    <p>Get ready to explore powerful tools and manage our system with efficiency and precision.</p>
                    <p>Here are your account details:</p>
                    <ul>
                        <li><strong>Email:</strong> ${email}</li>
                        <li><strong>Password:</strong> ${password}</li>
                    </ul>  
                    
                    <h6>Remember,</h6>
                    <p>Ensure to keep your login details secure and confidential for the safety of our system.</p>
                    <p>Welcome aboard and happy administrating!</p>       
                </div>
                       
            </div>
        </body>
        </html>
    `;
};

const registerCAPADMINAccountEmail = (username, email, password, activationCode) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Management: Welcome to Our Platform</title>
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
                    <h2>Welcome, <span style="color: #007bff;">${username}</span>!</h2>
                    <p>Welcome to our system administration platform!</p>
                    <p>We're delighted to have you join our team of system administrators.</p>
                    <p>Get ready to explore powerful tools and manage our system with efficiency and precision.</p>
                    <p>Here are your account details:</p>
                    <ul>
                        <li><strong>Email:</strong> ${email}</li>
                        <li><strong>Password:</strong> ${password}</li>
                    </ul>
                    <h4>Remember,</h4>
                    <p>Ensure to keep your login details secure and confidential for the safety of our system.</p>
                    <p>Welcome aboard and happy administrating!</p>
                    <p>
                        Your activation code is : ${activationCode}
                    </p>      
                </div>
                     
            </div>
        </body>
        </html>
    `;
};


const onappPasswordReset = (username, email, password) => {
    return `
    <!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset Confirmation</title>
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
            <img src="https://example.com/images/logo.png" alt="Company Logo">
        </div>
        <div class="content">
            <h2>Password Reset Confirmation</h2>
            <p>Hello, <span style="color: #007bff;">${username}</span>!</p>
            <p>Your password has been successfully reset. Here are your updated account details:</p>
            <ul>
                <li><strong>Email:</strong> ${email}</li>
                <li><strong>New Password:</strong> ${password}</li>
            </ul>
            <p>For security reasons, please keep your new password confidential and do not share it with others.</p>
            <p>If you did not initiate this password reset, please contact our support immediately.</p>
            <p>
                To log in with your new password, please click the button below:
            </p>
            <p>
                <a href="https://example.com/login" class="button">Log In</a>
            </p>
        </div>
        <div class="footer">
            &copy; ${new Date().getFullYear()} Company Name | Built at Ujuzi Code ™
        </div>
    </div>
</body>

</html>

    `;
}

const resetPasswordConfirmation = (username, email, password) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Management: Password Reset Confirmation</title>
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
                    <h2>Password Reset Confirmation</h2>
                    <p>Hello, <span style="color: #007bff;">${username}</span>!</p>
                    <p>Your password has been successfully reset. Here are your updated account details:</p>
                    <ul>
                        <li><strong>Email:</strong> ${email}</li>
                        <li><strong>New Password:</strong> ${password}</li>
                    </ul>
                    <p>For security reasons, please keep your new password confidential and do not share it with others.</p>
                    <p>If you did not initiate this password reset, please contact our support immediately.</p>
                    <p>
                        To log in with your new password, please click the button below:
                    </p>
                    <p>
                        <a href="https://dev.sideways.ujuzi.co.de" class="button">Log In</a>
                    </p>        
                </div>
            </div>
        </body>
        </html>

    `;
};

const activateUser = (username, email) =>{
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Management: Account Activation Confirmation</title>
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
                    <h2>Account Activation Confirmation</h2>
                    <p>Hello, <span style="color: #007bff;">${username}</span>!</p>
                    <p>Your account has been successfully activated. Here are your account details:</p>
                    <ul>
                        <li><strong>Email:</strong> ${email}</li>
                    </ul>
                    <p>Welcome aboard our system administration platform!</p>
                    <p>Start exploring powerful tools and manage our system with efficiency and precision.</p>
                    <p>To log in to your account, please click the button below:</p>
                    <p>
                        <a href="https://dev.sideways.ujuzi.co.de" class="button">Log In</a>
                    </p>        
                </div>
            </div>
        </body>
        </html>
`;
}

const deActivateUser = (username) =>{
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Management: Account Deactivation Notice</title>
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
                    <h2>Account Deactivation Notice</h2>
                    <p>Hello, <span style="color: #007bff;">${username}</span>!</p>
                    <p>Your account has been deactivated.</p>
                    <p>If you have any questions or concerns, please contact our support team.</p>
                    <p>
                        To reactivate your account, please contact our support team directly.
                    </p>        
                </div>
            </div>
        </body>
        </html>
`
}

module.exports = { registerAdminAccountEmail, registerCAPADMINAccountEmail, resetPasswordConfirmation, activateUser, deActivateUser, onappPasswordReset }

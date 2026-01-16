
function generateActivationLink() {
    return `${process.env.APPLICATION_BASEURL}/activate`;
}

const registeredPassangerAccountEmail = (username, email) => {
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
                    margin: 0;
                    padding: 0;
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
                    background-color: #DB3F35;
                    color: #ffffff;
                    text-decoration: none;
                    border-radius: 5px;
                }
                .footer {
                    text-align: center;
                    color: #888888;
                    font-size: 12px;
                    margin-top: 20px;
                }
                h2, h4 {
                    color: #DB3F35;
                    margin-bottom: 10px;
                }
                p {
                    margin-bottom: 15px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="logo">
                    <img src="https://sidewaystoursandcarhire.com/images/logo.png" alt="Company Logo">
                </div>
                <div class="content">
                    <h2>Welcome, <span style="color: #DB3F35;">${username}</span>!</h2>
                    <p>Thank you for joining our platform with the email address: <strong>${email}</strong>.</p>
                    <p>We're excited to have you on board and look forward to serving you.</p>
                    <p>Your registration has been received and is currently pending approval. Please wait until an administrator approves your registration. You will receive another email with your credentials once your registration is approved.</p>
                    <h4>Next Steps:</h4>
                    <p>Once your registration is approved, you will receive an email containing your login details and instructions on how to activate your account.</p>
                    <p>Meanwhile, ensure to keep your email secure and confidential for the safety of our system.</p>
                    <p>Welcome aboard and happy travelling!</p>     
                </div>
                <div class="footer">
                    &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
                </div>        
            </div>
        </body>
        </html>
            `;
    };

const staffRegistrationAlertEmail = ( username, mobileNumber, email, contract_expiry, roles, url) => {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Sideways Tours and Car Hire</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background-color: #f6f6f6;
                    margin: 0;
                    padding: 0;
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
                .button-group {
                    display: flex;
                    justify-content: center;
                    margin-block: 10px;
                }
              
                .action_button {
                    display: inline-block;
                    text-align: center;
                    border: #f6f6f6 solid 1px;
                    border-radius: 10px;
                    padding: 10px 20px;
                    margin: 10px;
                    width: 50%;
                    color: #ffffff;
                    text-decoration: none;
                    font: bold 24px Arial, sans-serif;
                    cursor: pointer;
                    background-color: #F0121C;
                }
                .reject_button {
                    background-color: #DB3F35;
                }
                .footer {
                    text-align: center;
                    color: #888888;
                    font-size: 12px;
                    margin-top: 20px;
                }
                h2, h4 {
                    margin-bottom: 10px;
                }
                p {
                    margin-bottom: 15px;
                }
                .loading, .success, .error {
                    display: none;
                    text-align: center;
                    margin-top: 15px;
                }
                .loading {
                    color: #888888;
                }
                .success {
                    color: #48ee23;
                }
                .error {
                    color: #DB3F35;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="logo">
                    <img src="https://sidewaystoursandcarhire.com/images/logo.png" alt="Company Logo">
                </div>
                <div class="content">
                    <h4>Dear Approver,</h4>
                    <p>A new staff member has created an account under your organization. See details below:</p>
                    <p>User Name: <strong>${username}</strong>.</p>
                    <p>Email: <strong>${email}</strong>.</p>
                    <p>Phone Number: <strong>${mobileNumber}</strong>.</p>
                    <p>Contract Expiry : <strong>${contract_expiry}</strong>.</p>
                    <p>Account: <strong>${roles}</strong>.</p>
                    <div class="button-group">
                        <a href="${url}" target="_blank" class="action_button">
                            Action
                        </a>
                    </div>
                </div>
                <div class="footer">
                    &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
                </div>
            </div>
        </body>
        </html>        
    `;
};

    const newRegistrationAdminEmail = (username, email) => {
        return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>New Driver Registration Notification</title>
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
                    <h2>New Driver Registration Notification</h2>
                    <p>Driver ${username} has registered on the platform and is pending approval.</p>        
                </div>
                <div class="footer">
                    &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
                </div>
            </div>
        </body>
        </html>`;
    };
    
const registerMobileUserAccountEmail = (username, email, password, role, index_no) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New ${role} Registration Notification</title>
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
        .role_outline{}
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
            <h5>Hello ${username}, Welcome to sideways tours.</h5>
            <p>Your email has been used to register a <span class="role_outline">${role}</span> account.</p>
            <p>Your account details are as follows:</p>
            <p>Email: ${email}</p>
            <p>Index Number: ${index_no}</p>
            <p>Password: ${password}</p>
        
        </div>
       
    </div>
</body>
</html>
    `
};

const accountActivationEmail = () => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Activated</title>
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
                <h2>Account Activated</h2>
                <p>Your account has been successfully activated!</p>
                <p>You can now log in to our platform and start enjoying our services.</p>
                <p>Thank you for choosing us!</p>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
            </div>
        </div>
    </body>
    </html>

    `;
};

const resetPasswordEmail = () => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Activated</title>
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
                <h2>Password Reset</h2>
                <p>Your password has been successfully reset!</p>
                
                <p>Continue enjoying our services!</p>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
            </div>
        </div>
    </body>
    </html>

    `;
};

const recoverAccountEmail = (username, email, password) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recover Account Notification</title>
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
            <h2>Welcome Back. Find below your new details.</h2>
            <p> Username: ${username}</p>
            <p>Email: ${email}</p>
            <p>Password: ${password}</p>
            <p>Account status: active</p>
        
        </div>
       
    </div>
</body>
</html>
    `
};

const AccountRegistrationApprovalEmail = () => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Activation Notification</title>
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
                <p>Dear User,</p> 
                <p>Your registration for a passenger account has been approved. Login to continue.</p>        
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
            </div>
        </div>
    </body>
    </html>
    `
};

const AccountRegistrationRejectionEmail = () => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Registration Rejected</title>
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
                <p>Dear User,</p> 
                <p>Your registration for a passenger account was rejected. Please contact your organization's admin for further assistance. </p>        
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} SIDEWAYS TOURS AND CAR HIRE | Built by Ujuzi Code ™
            </div>
        </div>
    </body>
    </html>
    `
};


module.exports = { recoverAccountEmail,AccountRegistrationRejectionEmail, resetPasswordEmail, registeredPassangerAccountEmail, newRegistrationAdminEmail, accountActivationEmail, registerMobileUserAccountEmail, staffRegistrationAlertEmail, AccountRegistrationApprovalEmail }

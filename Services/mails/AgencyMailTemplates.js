
function generateActivationLink(email, activationCode) {
    return `${process.env.APPLICATION_BASEURL}/activate?email=${email}&code=${activationCode}`;
}

const registerAgencyOrganisationUserEmail = (username, email, organisation, index_no, password) => {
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
          <h2 style="color: #007bff; margin-bottom: 0.5em;">Dear ${username}.</h2>
          <p style="font-size: 1.1em;">
            Your admin account has been created successfully. Please find your login credentials below.
        </p>
          <p>
            Below are your <strong>passenger account credentials</strong>. Please keep them safe and use them to log in:
          </p>
          <div style="background: #f6f8fa; border-radius: 8px; padding: 1em 1.5em; margin: 1em 0; box-shadow: 0 2px 8px #eef2f7;">
            <ul style="list-style: none; padding: 0;">
              <li><strong>Organisation:</strong> <span style="color: #007bff;">${organisation}</span></li>
              <li><strong>Email:</strong> <span style="color: #333;">${email}</span></li>
              <li><strong>Password:</strong> <span style="color: #333;">${password}</span></li>
            </ul>
          </div>
        </div>
      </div>
</body>
</html>
`;
};

module.exports = { registerAgencyOrganisationUserEmail };
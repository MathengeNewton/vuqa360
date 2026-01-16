
const year = new Date().getFullYear();
const sendCMContactusLeadEmail =({
    name,business_name,best_time,phone, industry, message
})=>{
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cloud Message</title>
        <style>
            /* Add your corporate colors and styling here */
            body {
                font-family: Arial, sans-serif;
                background-color: #f6f6f6;
                padding-top: 10px;
            }

            .intor {
                font-size:15px !important;
            }
            .autro {
                font-size:15px !important;
            }
            .body{
                padding:20px;
            }
    
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 5px;
                box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
            }
            .logo {
                display: flex;
                width: 100%;
                margin-top: 20px;
                margin-bottom: 20px;
                padding-inline: 6px;
            }
            .logo-image{
                display: flex;
                margin-bottom: 20px;
                text-align: center;
                width: 90%;
            } 
            ul {
                list-style: none; 
                padding-left: 0;  
            }
            
            li {
                padding: 3px;   
                margin: 5px;   
                width: 80%;
                font-size: 1.2rem;
                border-bottom: 1px solid #000;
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

            .features{
                font-size: 1.2rem;
            }

            .features-content{                
                border-bottom: 1px solid #000;
                width: 80%;
                padding-bottom: 2px;
            }
    
            .footer {
                text-align: center;
                color: black;
                background-color: rgb(240, 240, 240);
                font-size: 12px;
                width: 100%;
                height:60px;
                padding-top: 20px;
                margin-top: 10px;
            }
            .footer a{
                color: black;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <section class="body">
                <div class="logo">
                    <div class="logo-image">
                        <img src="http://104.248.93.205/images/images/cloudmessage.png" alt="Company Logo" class="logo-image">
                    </div>
                </div>
                <div class="content">
                    <h2>Hi, ${ name }</h2>
                    
                    <p class="intor">Thank you for contacting us. We have received your message and will respond as soon as possible</p>
            
                    <h2>Details of Your Message:</h2>
                    <p><strong>Contact person:</strong> ${ name }</p>
                    <p><strong>Business Name:</strong> ${ business_name }</p>
                    <p><strong>Phone Number:</strong> ${ phone }</p>
                    <p><strong>Industry:</strong> ${ industry }</p>
                    <p><strong>Best Time to contact:</strong> ${best_time}</p>
                    <p><strong>Your Message:</strong></p>
                    <p>${message}</p>

                    <div class="autro">
                        <p>We appreciate your interest and will get back to you promptly.</p>
                        <p>Best regards,</p>
                    </div>  
                    
                </div>
            </section>

            <div class="footer">
                <div>
                    &copy; ${year} Cloud Message Mailer service | Built by Ujuzi Code ™
                </div>   
                <div>
                    <a href="%unsubscribe_url%"><small><u>unsubscribe</u></small></a>
                </div>
            </div>  

        </div>
    </body>
    </html>
    `
};

const sendCMContactusSalesEmail =({
    name,email,business_name,best_time,phone,industry,message
})=>{

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cloud Message</title>
        <style>
            /* Add your corporate colors and styling here */
            body {
                font-family: Arial, sans-serif;
                background-color: #f6f6f6;
            }
    
            .intor {
                font-size:15px !important;
            }
            .autro {
                font-size:15px !important;
            }
            .body{
                padding:20px;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 5px;
                box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
            }    
            .logo {
                display: flex;
                width: 100%;
                margin-top: 20px;
                margin-bottom: 20px;
                padding-inline: 6px;
            }
            .logo-image{
                display: flex;
                margin-bottom: 20px;
                text-align: center;
                width: 90%;
            }    
            ul {
                list-style: none; 
                padding-left: 0;  
            }
            
            li {
                padding: 3px;   
                margin: 5px;   
                width: 80%;
                font-size: 1.2rem;
                border-bottom: 1px solid #000;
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
    
            .features{
                font-size: 1.2rem;
            }
    
            .features-content{                
                border-bottom: 1px solid #000;
                width: 80%;
                padding-bottom: 2px;
            }
    
            .footer {
                text-align: center;
                color: black;
                background-color: rgb(240, 240, 240);
                font-size: 12px;
                width: 100%;
                height:60px;
                padding-top: 20px;
                margin-top: 10px;
            }
            .footer a{
                color: black;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <section class="body">
                <div class="logo">
                    <div class="logo-image">
                        <img src="http://104.248.93.205/images/images/cloudmessage.png" alt="Company Logo" class="logo-image">
                    </div>
                </div>
                <div class="content">
                    <p>Hello Sales Team,</p>
                    <section class="intor">
                        <p>A new message has been received through cloudmessage website's contact us form:</p>
                    </section>
                    <p>Below are the details:</p>
                    <blockquote style="padding-left: 15px;">
                        <p><strong>Email:</strong> ${ email }</p>
                        <p><strong>Contact person's Name:</strong> ${ name }</p>
                        <p><strong>Business Name:</strong> ${ business_name }</p>
                        <p><strong>Phone Number:</strong> ${ phone }</p>
                        <p><strong>Industry:</strong> ${ industry }</p>
                        <p><strong>Best Time:</strong> ${best_time}</p>
                        <p><strong>Message:</strong></p>
                        <p>${message}</p>
                    </blockquote>
                    <div class="autro">
                        <p>Please respond promptly to address the user's inquiry.</p>            
                        <p>Best regards,</p>
                    </div>  
                </div>
            </section>
            <div class="footer">
                <div>
                    &copy; ${year} Cloud Message Mailer service | Built by Ujuzi Code ™
                </div> 
                <div style="text-align: center; padding-top: 5px;">
                    <small>This is an automated email. Do not reply.</small>
                </div>
            </div>         
        </div>
    </body>
    </html>
    `;
};


module.exports = {
    sendCMContactusLeadEmail,
    sendCMContactusSalesEmail
}
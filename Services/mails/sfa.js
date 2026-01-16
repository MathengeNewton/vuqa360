const year = new Date().getFullYear();
const logo = `http://104.248.93.205/images/images/icon.png`;
const defaultFeatures = "SFA Admin App, SFA Admin Portal, SFA Customer App, SFA Customer Portal";

const sendSFARequestForDemoEmail =({
    accountName,business_name,best_time,phone,location,features,
})=>{
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Our Platform</title>
    <style>
        /* Add your corporate colors and styling here */
        body {
            font-family: Arial, sans-serif;
            background-color: rgb(255, 255, 255);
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
            margin-bottom: 20px;
        }

        .logo-image{
            text-align: left;
            width: 50%;
        }

        .logo-text{
            text-align: center;
            padding-top: 50px ;
            font-weight: bold;
            font-size:x-large;
            width: 50%;
        }  
        .feature-list{
            width:100%;
            padding-inline: 5px;
        }

        
        ul {
            list-style: none; 
            padding-left: 0;  
        }
        
        li {
            padding: 3px;   
            margin: 5px;   
            width: 80%;
            font-size: .9rem;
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

        .feature-list li{
            border-bottom: 1px solid #000;
        }

        .features-content{                
            width: 80%;
            padding-bottom: 2px;
        }

        .footer {
            text-align: center;
            color: black;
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
            <div class="logo ">
                <div class="logo-image">
                    <img src="http://104.248.93.205/images/images/icon.png" alt="Company Logo">
                </div>
                <div class="logo-text">
                    Sales Force Automation
                </div>
            </div>
            <div class="content">
                <h2>Hi, ${ accountName }</h2>
                
                <section class="intor">
                    <p>We have received your demo request below.</p>                    
                    <p>A sales representative will contact you  to facilitate your request.Your request for a demo is as follows:</p>
                </section>
                <ul>
                    <li><strong>Business Name:</strong> ${ business_name || '-' }</li>
                    <li><strong>Best time to call:</strong> ${ best_time || '-' }</li>
                    <li><strong>Phone:</strong> ${ phone }</li>
                    <li><strong>Town/City:</strong> ${ location || '-' }</li>
                    <li><strong>${ features ? 'Interested' : 'All' } features: </strong> ${ features ? features : defaultFeatures }</li>
                </ul>
                <div class="autro">
                    <p>Thank you for your interest in sales Force Automation's products and services.</p>
                    <p> Best Regards</p> 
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

const sendSalesRequestForDemo =({
    accountName,business_name,best_time,phone,location,features, email,channel
})=>{

    return`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Our Platform</title>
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
                padding:30px;
            }
            .container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 5px;
                box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
            }

            .feature-list{
                width:100%;
                padding-inline: 5px;
            }

            .feature-list li{
                border-bottom: 1px solid #000;
            }

            .logo {
                display: flex;
                margin-bottom: 20px;
            }
    
            .logo-image{
                text-align: left;
                width: 50%;
            }

            .logo-text{
                text-align: center;
                padding-top: 25px ;
                font-weight: bold;
                font-size:large;
                width: 50%;
            } 

            ul {
                list-style: none;     /* Remove bullets */
                padding-left: 0;     /* Remove default padding */
            }
            
            li {
                padding-top: 3px;   
                padding-bottom: 3px;   
                margin: 5px;   
                width: 80%;
                font-size: 1.2rem;
                border-bottom: 1px solid #000;   /* Add bottom border */
            }
    
            .content {
                color: #333333;   
                padding-bottom: 3px;   
                margin: 5px; 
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
                color: black;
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
                <div class="logo ">
                    <div class="logo-image">
                        <img src='http://104.248.93.205/images/images/icon.png' alt="Company Logo">
                    </div>
                    <div class="logo-text">
                        Sales Force Automation
                    </div>
                </div>
                <div class="content">
                    <h2>Hi Sales Team,</h2>                    
                    <section class="intor">
                        <p>A new demo request has been submitted from our website.</p>
                        <p> A sales representative should contact the customer. Request for a demo request is as follows:</p>
                    </section>
                    <ul>
                        <li><strong>Lead Name:</strong> ${ accountName } </li>
                        <li><strong>Business Name:</strong> ${ business_name || '-' }</li>
                        <li><strong>Best time to call:</strong> ${ best_time || "-"}</li>
                        <li><strong>Phone:</strong> ${ phone }</li>
                        <li><strong>Email:</strong> ${ email }</li>
                        <li><strong>How did you hear about us:</strong> ${ channel || "--" }</li>
                        <li><strong>Town/City:</strong> ${ location || "-" }</li>
                        <li><strong>Features: </strong> ${ features ? features : defaultFeatures }</li>
                    </ul>
                    <div class="autro">
                        <p>Thank you for your efforts in making Ujuzi Code Ltd’s products and services the best in the market.</p>
                        <p> Regards</p> 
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

const sendPricingMail = ({accountName}) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Our Platform</title>
        <style>
            /* Add your corporate colors and styling here */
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
                display: flex;
                margin-bottom: 20px;
                padding-inline: 2px;
            }
    
            .logo-image{
                text-align: left;
                width: 50%;
                background-color: #ffffff;
            }

            .logo-text{
                text-align: center;
                padding: 20px ;
                font-weight: bold;
                width: 50%;
            }

            ul {
                list-style: none;     /* Remove bullets */
                padding-left: 0;     /* Remove default padding */
            }
            
            li {
                padding: 3px;   
                margin: 5px;   
                width: 80%;
                font-size: 1.2rem;
                border-bottom: 1px solid #000;   /* Add bottom border */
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
            .footer a{
                color: #888888;
            }

            .package {
                padding: 10px;
                margin-bottom: 20px;
            }

            .package-title {
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 10px;
            }

            .package-details {
                margin-bottom: 10px;
            }

            .package-price {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 10px;
            }

            .package-subtitle {
                font-size: 16px;
                font-weight: bold;
                margin-bottom: 10px;
            }

            .package-details table {
                border-collapse: collapse;
                width: 100%;
            }
            
            .package-details th,
            .package-details td {
                border: 1px solid black;
                padding: 8px;
            }

        </style>
    </head>
    <body>
        <div class="container">
            <div class="logo ">
                <div class="logo-image">
                    <img src="http://104.248.93.205/images/images/icon.png" alt="Company Logo">
                </div>
                <div class="logo-text">
                    Sales Force Automation
                </div>
            </div>
            <div class="content">
                <h2>Hi, ${ accountName || '' }</h2>
                <p> Here is your itemized SFA package breakdown</span>,</p>
                
                <div class="package">
                    <div class="package-title">Growth Package</div>
                    <div class="package-details">
                        Ideal for smaller businesses with 1-5 sales representatives<br>
                        Unrestricted access to all current features and any future basic level features
                    </div>
                    <div class="package-price">Ksh: 100,000</div>
                    <div class="package-subtitle">Package Details</div>
                    <div class="package-details">
                        <table>
                            <tr>
                            <th>Description</th>
                            <th>Amount</th>
                            </tr>
                            <tr>
                            <td>Setup fee and new onboarding training</td>
                            <td>Ksh 20,000</td>
                            </tr>
                            <tr>
                            <td>Monthly fee for 8 months (Ksh 10,000 per month)</td>
                            <td>Ksh 80,000</td>
                            </tr>
                        </table>
                    </div>
                
                <div class="package">
                    <div class="package-title">Medium Package</div>
                    <div class="package-details">
                        Ideal for medium businesses with 1-10 sales representatives<br>
                        Unrestricted access to all current features and any medium future features
                    </div>
                    <div class="package-price">Ksh: 150,000</div>
                    <div class="package-subtitle">Package Details</div>
                    <div class="package-details">
                        <table>
                            <tr>
                            <th>Description</th>
                            <th>Amount</th>
                            </tr>
                            <tr>
                            <td>Setup fee and new onboarding training</td>
                            <td>Ksh 30,000</td>
                            </tr>
                            <tr>
                            <td>Monthly fee for 6 months (Ksh 20,000 per month)</td>
                            <td>Ksh 120,000</td>
                            </tr>
                        </table>
                    </div>
                </div>
                
                <div class="package">
                    <div class="package-title">Enterprise Package</div>
                    <div class="package-details">
                    Ideal for larger businesses with 10+ sales representatives<br>
                    Unrestricted access to all current features and any and all future features
                    </div>
                    <div class="package-price">Ksh: 250,000</div>
                    <div class="package-subtitle">Package Details</div>
                    <div class="package-details">
                        <table>
                            <tr>
                            <th>Description</th>
                            <th>Amount</th>
                            </tr>
                            <tr>
                            <td>Setup fee and new onboarding training</td>
                            <td>Ksh 50,000</td>
                            </tr>
                            <tr>
                            <td>Monthly fee for 4 months (Ksh 50,000 per month)</td>
                            <td>Ksh 200,000</td>
                            </tr>
                        </table>
                    </div>
                </div>  
                <p> We offer a <strong>free 7 day trial</strong> that delivers a hands on experience with SFA. Please don’t hesitate to reach out if you’d like to give it a try!</p>
            </div>
            <div class="footer">
                &copy; ${year} Cloud Message Mailer service | Built by Ujuzi Code ™
            </div>   
            <div class="footer">
                <a href="%unsubscribe_url%"><small><u>unsubscribe</u></small></a>
            </div>         
        </div>
    </body>
    </html>
    `
}

const sendPricingSalesEmail = ({
    accountName, business_name,best_time,phone,email,channel, location, features
}) => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Our Platform</title>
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
                margin-bottom: 20px;
            }
    
            .logo-image{
                text-align: left;
                width: 50%;
            }

            .logo-text{
                text-align: center;
                padding-top: 50px ;
                font-weight: bold;
                font-size:x-large;
                width: 50%;
            }  
            .feature-list{
                width:100%;
                padding-inline: 5px;
            }
            .content {
                margin-bottom: 30px;
                color: #333333;
            }
            .request{
                padding: 3px; 
            }

            ul {
                list-style: none;     /* Remove bullets */
                padding-left: 0;     /* Remove default padding */
            }
            
            li {  
                margin: 5px;   
                padding: 3px; 
                width: 80%;
                font-size: 1.2rem;
                border-bottom: 1px solid #000;   /* Add bottom border */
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

            .feature-list li{
                border-bottom: 1px solid #000;
            }

            .features-content{                
                width: 80%;
                padding-bottom: 2px;
            }
    
            .footer {
                text-align: center;
                color: black;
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
                <div class="logo ">
                    <div class="logo-image">
                        <img src='http://104.248.93.205/images/images/icon.png' alt="Company Logo">
                    </div>
                    <div class="logo-text">
                        Sales Force Automation
                    </div>
                </div>
                <div class="content">
                    <h2>Hi Sales Team,</h2>
                    <section class="intor">
                        <p>A new pricing request has been requested from the sfa website.</p>
                        <p>A sales representative should contact the customer. The request for pricing request is as follows:</p>
                    </section>
                    <section class="request">
                        <ul>
                            <li><strong>Lead Name:</strong> ${ accountName }</li>
                            <li><strong>Business Name:</strong> ${ business_name || '-' }</li>
                            <li><strong>Best time to call:</strong> ${ best_time || '-' }</li>
                            <li><strong>Phone:</strong> ${ phone }</li>
                            <li><strong>Email:</strong> ${ email }</li>
                            <li><strong>How did you hear about us:</strong> ${ channel || '-' }</li>
                            <li><strong>Town/City:</strong> ${ location || '-' }</li>
                            <li><strong>Features: </strong> ${ features ? features : defaultFeatures }</li>
                        </ul>
                    </section>
                    <section class="autro">
                        <p>Kindly action to this within the next 48 hours to keep leads on potential clients active.</p>
                        <p> Regards</p> 
                    </section>      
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
}

module.exports = {
    sendSFARequestForDemoEmail,
    sendSalesRequestForDemo,
    sendPricingMail,
    sendPricingSalesEmail
}
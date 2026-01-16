


const unassignedBookingsMailTemplate = () => {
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
            <h2>Dispatch Report.</h2>
            <p>Your driver contract with Sideways tours and car hire is no longer valid as of today.</p>
            <p>Contact sideways admin for more information on renewal.</p>
        </div>
       
    </div>
</body>
</html>
    `
};


const newBookingsMailAlert = (passenger_name, route, stage,trip_date, trip_code) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Booking Alert. </title>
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
            <h5>New Booking alert.</h5>
            <p>Dear ${passenger_name}, thank you for booking a ride with us. Your booking details are as follows:</p>
            <p>Route: ${route}.</p>
            <p>Stage: ${stage}.</p>
            <p>Trip Date: ${trip_date}.</p>
            <p>Trip Code: ${trip_code}.</p>
        </div>
       
    </div>
</body>
</html>
    `
};

const tripConfirmationMailAlert = (passenger_name, route, stage,trip_date, registration,model, code, session) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trip Confirmation. </title>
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
            <h5>Trip Confirmation.</h5>
            <p>Dear ${passenger_name}, thank you for booking a ride with us.</p>
            <p>Your trip details on ${trip_date} are as follows:</p>
            <p><strong>Route: </strong>${route}.</p>
            <p><strong>Stage: </strong>${stage}.</p>
            <p><strong>Vehicle Registration: </strong>${registration}.</p>
            <p><strong>Vehicle Model: </strong>${model}.</p>
            <p><strong>Your code: </strong>${code}.</p>
            <p><strong>Session: </strong>${session}.</p>
        </div>
    </div>
</body>
</html>
    `
};

const tripStartMailAlert = (passenger_name) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trip Start Alert. </title>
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
            <h5>Trip Confirmation.</h5>
            <p>Dear ${passenger_name},</p>
            <p>Your trip has started. Please be at your stage in good time and be on the lookout for your vehicle.</p>
        </div>
    </div>
</body>
</html>
    `
};

const passengerDriverArrivalMailAlert = (
    passenger_name, 
    stage,
    vehicle_registration,
    driver) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vehicle Arrival Alert. </title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f6f6f6;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 30px;
            background-color: #ffffff;
            border-radius: 5px;
            box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
        }
        .logo {
            text-align: left;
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
            <h4>Vehicle arrived at your stage.</h4>
            <p>Dear ${passenger_name}, Your vehicle is at ${stage}:</p>
            <h4>Vehicle Details:</h4>
            <p>Vehicle Registration: ${vehicle_registration}.</p>
            <p>Driver: ${driver}.</p>
            <hr />
            <p>Please note. The vehicle will only be at any stage for a maximum of 5 minutes.</p>
        </div>
       
    </div>
</body>
</html>
    `
};

const noShowMailAlert = (
    name
) => {
    return `
    <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>No-Show Alert</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f6f6f6;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 30px auto;
            padding: 30px;
            background-color: #ffffff;
            border-radius: 5px;
            box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
        }
        .logo {
            text-align: left;
            margin-bottom: 20px;
        }
        .logo img {
            max-width: 200px;
        }
        .content {
            margin-bottom: 30px;
            color: #333333;
            line-height: 1.6;
        }
        .footer {
            text-align: center;
            color: #888888;
            font-size: 12px;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">
            <img src="https://sidewaystoursandcarhire.com/images/logo.png" alt="Company Logo">
        </div>
        <div class="content">
            <h4>No-Show Notification</h4>
            <p>Dear ${name},</p>
            <p>We regret to inform you that the vehicle scheduled for your trip has left the stage as you were not present at the time of departure.</p>
           
            <p>Your booking will now be marked as a <strong>No-Show</strong>.</p>
            <p>Please note that vehicles only remain at any stage for a maximum of <strong>5 minutes</strong>. We recommend arriving at the stage on time for future trips to avoid any inconveniences.</p>
            
        </div>       
    </div>
</body>
</html>
    `;
};

const dispatchReportsAlert = (
    tripsNeedingBreaking, 
    routesNeedingVehicles
) => {
    const formatTripsNeedingBreaking = tripsNeedingBreaking.map(trip => `
        <li>{trip.trip_code}-{trip.route}. reservations {trip.bookings}</li>
        <li>
            Trip ID: ${trip.trip_id}, Route: ${trip.route}, 
            Bookings: ${trip.bookings_count}, Capacity: ${trip.vehicle_capacity}
        </li>
    `).join('');

    const formatRoutesNeedingVehicles = routesNeedingVehicles.map(route => `
        <li>
            Route: ${route.route_name}, Bookings Count: ${route.bookings_count}
        </li>
    `).join('');

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dispatch processing</title>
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
            ul {
                padding-left: 20px;
            }
            li {
                margin-bottom: 10px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="logo">
                <img src="https://sidewaystoursandcarhire.com/images/logo.png" alt="Company Logo">
            </div>
            <div class="content">
                <h5>Dispatch Processing Report Date: ${new Date()}</h5>                

                ${tripsNeedingBreaking.length > 0 ? `
                    <h5>Trips Needing Breaking</h5>
                    <ul>${formatTripsNeedingBreaking}</ul>
                ` : '<p>No trips currently need breaking.</p>'}

                ${routesNeedingVehicles.length > 0 ? `
                    <h5>Routes Needing Vehicle Allocation</h5>
                    <ul>${formatRoutesNeedingVehicles}</ul>
                ` : '<p>All routes have default vehicles allocated.</p>'}
            </div>

           
        </div>
    </body>
    </html>
    `;
};

module.exports = { tripStartMailAlert, unassignedBookingsMailTemplate,noShowMailAlert, newBookingsMailAlert, dispatchReportsAlert, passengerDriverArrivalMailAlert, tripConfirmationMailAlert }

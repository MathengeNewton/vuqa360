const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid'); // Import uuidv4 for generating UUIDs
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Paths for passengers.csv, processed_pass.csv, and faulty_passenger_records.csv
const passengersFilePath = path.resolve(__dirname, 'migration_data/passengers.csv');
const processedPassengersFilePath = path.resolve(__dirname, 'migration_data/processed_pass.csv');
const faultyPassengersFilePath = path.resolve(__dirname, 'migration_data/faulty_passenger_records.csv');

// Helper function to load passengers from CSV
async function loadPassengersFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(passengersFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper function to write processed passengers to CSV
async function writeProcessedPassengersToCSV(passengers) {
    if (passengers.length === 0) return; // Skip if no records

    const header = Object.keys(passengers[0]).join(',') + '\n';
    const rows = passengers.map(passenger => Object.values(passenger).join(',')).join('\n');

    try {
        fs.writeFileSync(processedPassengersFilePath, header + rows, { encoding: 'utf8' });
        console.log('Processed passengers have been written to processed_pass.csv.');
    } catch (error) {
        console.error('Error writing processed passengers to CSV:', error);
    }
}

// Helper function to write faulty passengers to CSV
async function writeFaultyPassengersToCSV(faultyPassengers) {
    if (faultyPassengers.length === 0) return; // Skip if no faulty records

    const header = Object.keys(faultyPassengers[0]).join(',') + '\n';
    const rows = faultyPassengers.map(passenger => Object.values(passenger).join(',')).join('\n');

    try {
        fs.writeFileSync(faultyPassengersFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty passenger records have been written to faulty_passenger_records.csv.');
    } catch (error) {
        console.error('Error writing faulty passenger records to CSV:', error);
    }
}

async function seedPassengers() {
    try {
        const passengers = await loadPassengersFromCSV();
        const processedPassengers = []; // Store processed passenger data
        const faultyPassengers = []; // Store faulty passenger data
        const currentDate = new Date();

        for (const passenger of passengers) {
            try {
                // Validate required fields
                if (!passenger.email || !passenger.password) {
                    throw new Error('Email or password is missing.');
                }

                // Transform data for the User model
                const agency = await prisma.agency.findFirst({
                    where: { old_id: passenger.agency_id }, // Assuming agency_id corresponds to old_id
                });

                const newUser = {
                    id: uuidv4(), // Generate new UUID using uuidv4
                    old_id: passenger.id,
                    username: `${passenger.first_name} ${passenger.last_name}`,
                    email: passenger.email,
                    password: await bcrypt.hash(passenger.password, 10), // Hash the password
                    mobileNumber: passenger.phone,
                    agencyId: agency ? agency.id : null, // Set agencyId if found
                    index_no: passenger.index_no || null,
                    created_at: currentDate,
                    updated_at: currentDate,
                    contract_expiry: passenger.contract_date ? new Date(passenger.contract_date) : null,
                    status: passenger.approved === 'true' && passenger.active === 'true' ? 'ACTIVE' :
                            passenger.approved === 'false' ? 'PENDING_APPROVAL' : 'INACTIVE',
                    account_type: passenger.is_security === 'true' ? 'SECURITY' : 'REGULAR',
                    roles: 'PASSENGER',
                };

                // Push the new user to the processed list
                processedPassengers.push(newUser);

                // Optionally, create the user in the database
                // await prisma.user.create({
                //     data: newUser,
                // });

                console.log(`User ${newUser.username} seeded successfully.`);
            } catch (error) {
                console.error(`Error processing passenger ${passenger.email}:`, error);
                // Collect faulty passenger data with reason for the failure
                faultyPassengers.push({ ...passenger, reason: error.message });
                SentryErrorLogging(error);
            }
        }

        // Write processed passengers to CSV
        await writeProcessedPassengersToCSV(processedPassengers);
        // Write faulty passengers to CSV
        await writeFaultyPassengersToCSV(faultyPassengers);

        console.log('Passenger seeding completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding passengers:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the seeding function
// seedPassengers().catch((error) => {
//     console.error('Seeding failed:', error);
//     prisma.$disconnect();
// });

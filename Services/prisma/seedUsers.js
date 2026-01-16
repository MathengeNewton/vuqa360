const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Paths for the user input CSV and faulty seed users CSV
const usersFilePath = path.resolve(__dirname, 'migration_data/processed_pass.csv'); // Input CSV
const faultyUsersFilePath = path.resolve(__dirname, 'migration_data/faulty_seed_users.csv'); // Output for faulty records

// Helper function to load users from CSV
async function loadUsersFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(usersFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper function to write faulty users to CSV
async function writeFaultyUsersToCSV(faultyUsers) {
    if (faultyUsers.length === 0) return; // Skip if no faulty records

    const header = Object.keys(faultyUsers[0]).join(',') + '\n';
    const rows = faultyUsers.map(user => Object.values(user).join(',')).join('\n');

    try {
        fs.writeFileSync(faultyUsersFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty seed user records have been written to faulty_seed_users.csv.');
    } catch (error) {
        console.error('Error writing faulty seed user records to CSV:', error);
    }
}

async function seedUsers() {
    try {
        const users = await loadUsersFromCSV();
        const faultyUsers = []; // Store faulty user data

        for (const user of users) {
            try {
                // Validate required fields
                if (!user.email || !user.password) {
                    throw new Error('Email or password is missing.');
                }

                // Create user data object
                const newUser = {
                    id: user.id, // Generate new UUID using uuidv4
                    old_id: user.old_id,
                    username: user.username,
                    email: user.email,
                    password: user.password, // Hash the password
                    mobileNumber: user.mobileNumber,
                    agencyId: user.agencyId || null, // Use null if agencyId is not provided
                    index_no: parseInt(user.index_no) || null,
                    created_at: new Date(),
                    updated_at: new Date(),
                    contract_expiry: user.contract_expiry ? new Date(user.contract_expiry) : null,
                    status: user.status || 'INACTIVE', // Default to INACTIVE if not provided
                    account_type: user.account_type || 'REGULAR', // Default to REGULAR if not provided
                    roles: user.roles || 'USER', // Default role
                };

                // Optionally, create the user in the database
                await prisma.user.create({
                    data: newUser,
                });

                console.log(`User ${newUser.username} seeded successfully.`);
            } catch (error) {
                console.error(`Error processing user ${user.email}:`, error);
                // Collect faulty user data with reason for the failure
                faultyUsers.push({ ...user, reason: error.message });
                SentryErrorLogging(error);
            }
        }

        // Write faulty users to CSV
        await writeFaultyUsersToCSV(faultyUsers);

        console.log('User seeding completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding users:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the seeding function
// seedUsers().catch((error) => {
//     console.error('Seeding failed:', error);
//     prisma.$disconnect();
// });

const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

// File paths
const driversCSVPath = path.resolve(__dirname, 'migration_data/drivers.csv');
const processed_drivers = path.resolve(__dirname, 'migration_data/processed_drivers.csv');
const faultyDriversCSVPath = path.resolve(__dirname, 'migration_data/faulty_driver.csv');

// Bcrypt salt rounds
const SALT_ROUNDS = 10;

// Helper: Write to CSV
const writeToCSV = (filePath, data, headers) => {
    const csvContent = [
        headers.join(','),
        ...data.map((row) => headers.map((header) => row[header] || '').join(',')),
    ].join('\n');

    try {
        fs.writeFileSync(filePath, csvContent, 'utf8');
        console.log(`Data successfully written to ${filePath}`);
    } catch (error) {
        console.error(`Error writing to ${filePath}:`, error);
    }
};

// Helper: Load CSV data
const loadCSV = (filePath) => {
    return new Promise((resolve, reject) => {
        const records = [];
        fs.createReadStream(filePath)
            .pipe(csv())
            .on('data', (row) => records.push(row))
            .on('end', () => resolve(records))
            .on('error', (error) => reject(error));
    });
};

// Helper: Generate random start date in 2021
const getRandomDateIn2021 = () => {
    const start = new Date('2021-01-01');
    const end = new Date('2021-12-31');
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
};

// Main Seeding Function
const seedDrivers = async () => {
    const faultyDrivers = [];
    const users = [];
    const contracts = [];

    console.log('Loading drivers from CSV...');
    const drivers = await loadCSV(driversCSVPath);

    for (const driver of drivers) {
        try {
            // Validate driver data
            if (!driver.id || !driver.driver_name || !driver.driver_phone || !driver.password || !driver.user_name) {
                throw new Error('Missing required fields');
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(driver.password, SALT_ROUNDS);

            // Create User
            const userId = uuidv4();
            const user = {
                id: userId,
                old_id: driver.id,
                username: driver.user_name,
                password: hashedPassword,
                mobileNumber: driver.driver_phone,
                roles: 'DRIVER',
                status: driver.active === 'True' ? 'ACTIVE' : 'INACTIVE',
                created_at: new Date(),
                updated_at: null,
                contract_expiry: new Date('2024-12-31').toISOString(),
            };

            users.push(user);

            // Create Driver Contract
            const contract = {
                id: uuidv4(),
                userId: userId,
                isValid: true,
                status: 'ACTIVE',
                type: 'FULL_TIME',
                start_date: getRandomDateIn2021(),
                expiry_date: new Date('2024-12-31').toISOString(),
                created_at: new Date(),
                updated_at: null,
            };

            contracts.push(contract);

            console.log(`User ${user.username} with contract created.`);
        } catch (error) {
            // Log faulty driver with an error message
            faultyDrivers.push({
                id: driver.id,
                driver_name: driver.driver_name,
                driver_phone: driver.driver_phone,
                user_name: driver.user_name,
                error: error.message,
            });

            console.error(`Failed to process driver ${driver.driver_name}: ${error.message}`);
        }
    }

    // Write valid users and contracts to JSON (or DB insertion logic)
    writeToCSV(processed_drivers, users, [
        'id', 'old_id', 'username', 'password', 'mobileNumber', 'roles', 'status',
        'created_at', 'updated_at', 'contract_expiry',
    ]);

    writeToCSV('driver_contracts.csv', contracts, [
        'id', 'userId', 'isValid', 'status', 'type', 'start_date', 'expiry_date',
        'created_at', 'updated_at',
    ]);

    // Write faulty drivers to CSV
    writeToCSV(faultyDriversCSVPath, faultyDrivers, [
        'id', 'driver_name', 'driver_phone', 'user_name', 'error',
    ]);

    console.log('Seeding process completed.');
};

// Run the seeding function
seedDrivers().catch((error) => {
    console.error('Seeding process failed:', error);
});

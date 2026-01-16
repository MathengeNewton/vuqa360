const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Paths for vehicles.csv and faulty_vehicles.csv
const vehiclesFilePath = path.resolve(__dirname, 'migration_data/vehicles.csv');
const faultyVehiclesFilePath = path.resolve(__dirname, 'migration_data/faulty_vehicles.csv');

// Helper function to load vehicles from CSV
function loadVehiclesFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(vehiclesFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper function to write faulty vehicles to CSV
async function writeFaultyVehiclesToCSV(vehicles) {
    if (vehicles.length === 0) return; // Skip if no faulty records

    const header = Object.keys(vehicles[0]).join(',') + '\n';
    const rows = vehicles.map(vehicle => Object.values(vehicle).join(',')).join('\n');

    try {
        fs.writeFileSync(faultyVehiclesFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty vehicles have been written to faulty_vehicles.csv.');
    } catch (error) {
        console.error('Error writing faulty vehicles to CSV:', error);
    }
}

async function seedVehicles() {
    try {
        const vehicles = await loadVehiclesFromCSV();
        const faultyVehicles = []; // Store faulty vehicles

        for (const vehicle of vehicles) {
            try {
                // Ensure valid date or use default
            
                // Insert vehicle into the database
                const createdVehicle = await prisma.vehicle.create({
                    data: {
                        id: vehicle.id,
                        id: `${vehicle.old_id}`,
                        registration: vehicle.registration,
                        fleet_number: `${vehicle.fleet_number}` || null,
                        driver_id: null,
                        status: vehicle.status || 'ACTIVE',
                        ownership: vehicle.ownership || 'OUTSOURCED',
                        fuel_type: "", // Set default values as needed
                        make: "", // Set default values as needed
                        model: "", // Set default values as needed
                        capacity: parseInt(vehicle.capacity), // Fetch from CSV
                        service_mileage: 0, // Set default values as needed
                        current_mileage: 0, // Set default values as needed
                        next_inspection: null, // Set default values as needed
                        insurance_expiry: null, // Set default values as needed
                        vehicle_picture: null, // Set default values as needed
                        km_litre: null, // 
                        created_at: new Date(),
                        updated_at: new Date(),
                    },
                });

                console.log(`Vehicle ${vehicle.registration} seeded successfully.`);
            } catch (error) {
                console.error(`Error creating vehicle ${vehicle.registration}:`, error);
                SentryErrorLogging(error);
                faultyVehicles.push(vehicle); // Collect faulty vehicle data
            }
        }

        // Write faulty vehicles to CSV if any exist
        await writeFaultyVehiclesToCSV(faultyVehicles);

        console.log('Vehicle seeding completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding vehicles:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the seeding function
// seedVehicles().catch((error) => {
//     console.error('Seeding failed:', error);
//     prisma.$disconnect();
// });

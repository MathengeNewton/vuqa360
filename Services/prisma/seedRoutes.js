const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Paths for routes.csv and faulty_routes.csv
const routesFilePath = path.resolve(__dirname, 'migration_data/routes.csv');
const faultyRoutesFilePath = path.resolve(__dirname, 'migration_data/faulty_routes.csv');

// Helper function to load routes from CSV
function loadRoutesFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(routesFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper function to write faulty routes to faulty_routes.csv
async function writeFaultyRoutesToCSV(routes) {
    if (routes.length === 0) return; // Skip if there are no faulty routes

    const header = Object.keys(routes[0]).join(',') + '\n';
    const rows = routes.map(route => Object.values(route).join(',')).join('\n');

    try {
        fs.writeFileSync(faultyRoutesFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty routes have been written to faulty_routes.csv.');
    } catch (error) {
        console.error('Error writing faulty routes to CSV:', error);
    }
}

async function seedRoutes() {
    try {
        const routes = await loadRoutesFromCSV();
        const faultyRoutes = []; // Store faulty routes

        for (const route of routes) {
            try {
                // Insert route into the database
                await prisma.route.create({
                    data: {
                        id: route.id,
                        old_id: `${route.old_id}`,
                        start_point: route.start_point,
                        start_point_coordinates: route.start_point_coordinates || null,
                        end_point: route.end_point,
                        vehicle_id: route.vehicle_id || null,
                        route_code: route.route_code,
                        end_point_coordinates: route.end_point_coordinates || null,
                        estimate_length: parseFloat(route.estimate_length) || 0.0,
                        route_type: route.route_type || 'REGULAR',
                        status: route.status || 'ACTIVE',
                        created_at: route.created_at ? new Date(route.created_at) : new Date(),
                        updated_at: route.updated_at ? new Date(route.updated_at) : null,
                        agency_id: '61b55d7f-1b72-49f2-8f0b-1d947ba033bf', // Fixed agency ID
                    },
                });

                console.log(`Route ${route.route_code} seeded successfully.`);
            } catch (error) {
                console.error(`Error creating route ${route.route_code}:`, error);
                SentryErrorLogging(error);
                faultyRoutes.push(route); // Collect faulty route data
            }
        }

        // Write faulty routes to CSV if any exist
        await writeFaultyRoutesToCSV(faultyRoutes);

        console.log('Route seeding completed successfully.');
    } catch (error) {
        SentryErrorLogging(error);
        console.error('Error seeding routes:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the seeding function
// seedRoutes().catch((error) => {
//     console.error('Seeding failed:', error);
//     prisma.$disconnect();
// });

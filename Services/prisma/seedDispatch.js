const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { v4: uuidv4 } = require('uuid');
const { SentryErrorLogging } = require('../utils/exceptionHandler');

const prisma = new PrismaClient();

// Load CSV Data
const loadCSV = async (filePath) => {
    const records = [];
    return new Promise((resolve, reject) => {
        fs.createReadStream(path.join(__dirname, filePath))
            .pipe(csv())
            .on('data', (data) => records.push(data))
            .on('end', () => resolve(records))
            .on('error', (err) => reject(err));
    });
};

// Write Faulty Records to CSV for Debugging
const writeFaultyRecords = async (faultyRecords) => {
    const headers = [
        'id', 'route_id', 'driver_id', 'vehicle_id', 'travel_date', 'error_message',
    ];
    const filePath = path.join(__dirname, 'migration_data/faulty_dispatches.csv');
    const writeStream = fs.createWriteStream(filePath);

    writeStream.write(headers.join(',') + '\n');
    faultyRecords.forEach((record) => {
        const row = [
            record.id,
            record.route_id || '',
            record.driver_id || '',
            record.vehicle_id || '',
            record.travel_date || '',
            `"${record.error_message}"`,
        ].join(',');
        writeStream.write(row + '\n');
    });

    console.log('Faulty dispatches written to faulty_dispatches.csv');
};

// Seed Dispatch Records and Link Bookings
const seedDispatchRecords = async (shuttleJobs) => {
    const faultyDispatches = [];

    try {
        // Fetch all routes and map by old_id
        const routes = await prisma.route.findMany();
        const routeMap = Object.fromEntries(routes.map(route => [route.old_id, route.id]));

        // Fetch all users and map by old_id
        const users = await prisma.user.findMany();
        const userMap = Object.fromEntries(users.map(user => [user.old_id, user.id]));

        // Fetch all vehicles and map by old_id
        const vehicles = await prisma.vehicle.findMany();
        const vehicleMap = Object.fromEntries(vehicles.map(vehicle => [vehicle.old_id, vehicle.id]));

        // Fetch all trips and map by route_id
        const trips = await prisma.trip.findMany();
        const tripMap = Object.fromEntries(trips.map(trip => [`${trip.route_id}`, trip]));

        for (const job of shuttleJobs) {
            try {
                const routeId = routeMap[job.route_id];
                if (!routeId) {
                    throw new Error(`No matching route found for old_id ${job.route_id}`);
                }

                const driverId = job.driver_id ? userMap[job.driver_id] : null;
                const vehicleId = job.vehicle_id ? vehicleMap[job?.vehicle_id] : null;

                const travelDate = job.travel_date.split('T')[0];
                const tripKey = `${routeId}`;
                const trip = tripMap[tripKey];

                if (!trip) {
                    throw new Error(`No matching trip found for route ID ${routeId}`);
                }

                // Check if the dispatch already exists
                let dispatch = await prisma.dispatch.findFirst({
                    where: { trip_id: trip.id, dispatch_code: `DISPATCH-${job.id}` },
                });

                if (!dispatch) {
                    // Create a new dispatch if it doesn't exist
                    dispatch = await prisma.dispatch.create({
                        data: {
                            id: uuidv4(),
                            old_id: job.id,
                            dispatch_code: `DISPATCH-${job.id}`,
                            trip: { connect: { id: trip.id } },
                            driver: driverId ? { connect: { id: driverId } } : undefined,
                            vehicle: vehicleId ? { connect: { id: vehicleId } } : undefined,
                            starting_mileage: job.trip_distance_covered || '0',
                            ending_millage: job.trip_distance_covered || '0',
                            total_trip_cost: parseFloat(job.trip_total_cost) || 0.0,
                            cost_per_km: parseFloat(job.trip_cost_per_km) || 0.0,
                            status: job.job_status || 'COMPLETED',
                            created_at: new Date(job.job_start_time || new Date()),
                            updated_at: new Date(job.job_end_time || new Date()),
                        },
                    });
                    console.log(`Created dispatch for job ID ${job.id} and trip ID ${trip.id}`);
                }

                // Update all bookings related to this route
                const relatedBookings = await prisma.bookings.findMany({
                    where: {
                        route_id: routeId,
                        trip_id: null, // Not yet linked to any trip
                    },
                });

                for (const booking of relatedBookings) {
                    await prisma.bookings.update({
                        where: { id: booking.id },
                        data: { trip_id: trip.id, is_dispatched: true, status: 'RESERVED' },
                    });

                    await prisma.dispatchBooking.create({
                        data: {
                            dispatch: { connect: { id: dispatch.id } },
                            booking: { connect: { id: booking.id } },
                        },
                    });

                    console.log(`Linked booking ${booking.id} to dispatch ${dispatch.dispatch_code}`);
                }
            } catch (error) {
                console.error(`Failed to create dispatch for job ID ${job.id}:`, error);
                faultyDispatches.push({
                    id: job.id,
                    route_id: job.route_id,
                    driver_id: job.driver_id,
                    vehicle_id: job.vehicle_id,
                    travel_date: job.travel_date,
                    error_message: error.message,
                });
            }
        }

        if (faultyDispatches.length > 0) {
            await writeFaultyRecords(faultyDispatches);
        }

        console.log('Seeding process completed.');
    } catch (error) {
        console.error('Error seeding dispatch records:', error);
        SentryErrorLogging(error);
    } finally {
        await prisma.$disconnect();
    }
};

// Execute Seeding Process
const seedDatabase = async () => {
    try {
        const shuttleJobs = await loadCSV('migration_data/shuttle_jobs.csv');
        await seedDispatchRecords(shuttleJobs);
    } catch (error) {
        console.error('Error loading or seeding data:', error);
        SentryErrorLogging(error);
    }
};

seedDatabase();

const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// File paths
const shuttleJobsPath = path.resolve(__dirname, 'migration_data/completed_jobs.csv');
const bookingsPath = path.resolve(__dirname, 'migration_data/processed_complete_bookings.csv');
const newTripsCSVPath = path.resolve(__dirname, 'migration_data/new_trips.csv');
const newDispatchesCSVPath = path.resolve(__dirname, 'migration_data/new_dispatches.csv');

// Initialize trips map for grouping
const tripsMap = {};

// Helper: Write to CSV files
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

// Helper: Generate random string for trip codes
const generateRandomString = (length) => {
    let result = '';
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

// Main Migration Function
const migrateShuttleJobs = async () => {
    const trips = [];
    const dispatches = [];

    console.log('Loading bookings and shuttle jobs...');
    const bookings = await loadCSV(bookingsPath);
    const shuttleJobs = await loadCSV(shuttleJobsPath);

    const jobsByRouteAndDate = groupShuttleJobs(shuttleJobs);

    for (const [key, jobs] of Object.entries(jobsByRouteAndDate)) {
        const [routeId, tripDate, tripLeg] = key.split('_');

        // Create or retrieve a trip for the route, date, and leg
        let trip = tripsMap[key];
        if (!trip) {
            trip = {
                id: uuidv4(),
                trip_code: `trip_${generateRandomString(5)}`,
                route_id: routeId,
                trip_status: 'COMPLETED', // Assuming 'COMPLETED' as per job status
                trip_leg: tripLeg,
                trip_date: tripDate,
                created_at: new Date().toISOString(),
                updated_at: null,
            };

            trips.push(trip);
            tripsMap[key] = trip;
            console.log(`Generated trip: ${trip.trip_code} (Leg: ${tripLeg})`);
        }

        // Create dispatch records for the current trip
        jobs.forEach((job) => {
            const dispatchCode = `DIS_${uuidv4().slice(0, 3)}-${Date.now()}`;

            const dispatch = {
                id: uuidv4(),
                dispatch_code: dispatchCode,
                trip_id: trip.id,
                vehicle_id: job.vehicle_id,
                status: 'COMPLETED',
                securityCode: job.security_code || null,
                starting_millage: job.starting_millage || null,
                ending_millage: job.ending_millage || null,
                total_trip_cost: parseFloat(job.total_trip_cost) || 0,
                cost_per_km: parseFloat(job.cost_per_km) || 0,
                start_time: job.job_start_time,
                end_time: job.job_end_time,
                pickup_time: job.pick_up_time,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            dispatches.push(dispatch);
            console.log(`Generated dispatch: ${dispatch.dispatch_code} for trip ${trip.id}`);
        });
    }

    // Write trips and dispatches to CSV
    writeToCSV(newTripsCSVPath, trips, [
        'id', 'trip_code', 'route_id', 'trip_status', 'trip_leg', 'trip_date', 
        'created_at', 'updated_at',
    ]);

    writeToCSV(newDispatchesCSVPath, dispatches, [
        'id', 'dispatch_code', 'trip_id', 'vehicle_id', 'status', 'securityCode',
        'starting_millage', 'ending_millage', 'total_trip_cost', 'cost_per_km',
        'start_time', 'end_time', 'pickup_time', 'created_at', 'updated_at',
    ]);

    console.log('Migration process completed successfully.');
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

// Helper: Group shuttle jobs by route, date, and direction (leg)
const groupShuttleJobs = (jobs) => {
    return jobs.reduce((acc, job) => {
        console.log('Processing Job:', job);

        const tripDate = new Date(job.travel_date); // Extract YYYY-MM-DD
        const direction = job.direction ? job.direction.trim().toUpperCase() : 'OUTBOUND';
        const tripLeg = direction === 'INBOUND' ? 'INBOUND' : 'OUTBOUND';
        const key = `${job.route_id}_${tripDate}_${tripLeg}`;

        if (!acc[key]) acc[key] = [];
        acc[key].push(job);

        return acc;
    }, {});
};

// Run the migration process
migrateShuttleJobs().catch((error) => {
    console.error('Migration failed:', error);
});

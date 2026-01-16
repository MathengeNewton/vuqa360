const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

// File paths
const tripsCSVPath = path.resolve(__dirname, 'migration_data/new_trips.csv');
const faultyTripsCSVPath = path.resolve(__dirname, 'migration_data/faulty_trips_seed.csv');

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

// Main Function: Seed Trip Records
const seedTrips = async () => {
  const faultyTrips = [];

  console.log('Loading trip records from CSV...');
  const tripRecords = await loadCSV(tripsCSVPath);

  for (const record of tripRecords) {
    const { id, trip_code, route_id, trip_status, trip_leg, trip_date, created_at, updated_at } = record;

    try {
      // Fetch matching route UUID from the Route table using old_id
      const routes = await prisma.route.findMany({
        where: { old_id: route_id },
        select: { id: true },
      });

      if (routes.length === 0) {
        throw new Error(`No matching route found for old_id: ${route_id}`);
      }

      const route = routes[0];

      // Construct the trip object
      const trip = {
        id:uuidv4(),
        trip_code,
        route_id: route.id,
        trip_status,
        trip_leg,
        trip_date: new Date(trip_date),
        created_at: new Date(created_at),
        updated_at: updated_at ? new Date(updated_at) : null,
      };

      // Insert trip record into the database
      await prisma.trip.create({ data: trip });
      console.log(`Successfully seeded trip with code: ${trip_code}`);
    } catch (error) {
      // Log failed trip with an error message
      faultyTrips.push({ ...record, error: error.message });
      console.error(`Failed to seed trip with code ${trip_code}: ${error.message}`);
    }
  }

  // Log all faulty trips (including those not inserted)
  if (faultyTrips.length > 0) {
    writeToCSV(faultyTripsCSVPath, faultyTrips, [
      'id', 'trip_code', 'route_id', 'trip_status', 'trip_leg', 'trip_date',
      'created_at', 'updated_at', 'error',
    ]);
    console.log('Faulty trips written to faulty_trips_seed.csv');
  }

  console.log('Trip seeding process completed.');
  await prisma.$disconnect();
};

// Run the seeding function
seedTrips().catch(async (error) => {
  console.error('Seeding process failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});

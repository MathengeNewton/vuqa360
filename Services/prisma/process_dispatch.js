const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// File paths
const dispatchCSVPath = path.resolve(__dirname, 'migration_data/new_dispatches.csv');
const processedDispatchCSVPath = path.resolve(__dirname, 'migration_data/processed_dispatch.csv');
const faultyDispatchCSVPath = path.resolve(__dirname, 'migration_data/faulty_dispatch.csv');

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

// Main Function: Process Dispatch Records
const processDispatches = async () => {
  const faultyDispatches = [];
  const processedDispatches = [];

  console.log('Loading dispatch records...');
  const dispatchRecords = await loadCSV(dispatchCSVPath);

  for (const record of dispatchRecords) {
    try {
      const { id, vehicle_id, driver_id, ...rest } = record;

      // Fetch matching driver UUID from the User table using old_id
    //   const driver = await prisma.user.findUnique({
    //     where: { old_id: driver_id },
    //     select: { id: true },
    //   });

    //   if (!driver) {
    //     throw new Error(`No matching driver found for old_id: ${driver_id}`);
    //   }

      // Fetch matching vehicle UUID from the Vehicle table using old_id
      const vehicles = await prisma.vehicle.findMany({
        where: { old_id: vehicle_id },
        select: { id: true },
      });

      if (!vehicles) {
        throw new Error(`No matching vehicle found for old_id: ${vehicle_id}`);
      }

      const vehicle = vehicles[0];

      // Construct the processed dispatch record
      const processedRecord = {
        id,
        dispatch_code: record.dispatch_code,
        trip_id: record.trip_id,
        vehicle_id: vehicle.id,
        driver_id: 'a264d587-78cf-4213-91e3-217b0ca3d258',
        status: record.status,
        securityCode: record.securityCode,
        starting_millage: record.starting_millage,
        ending_millage: record.ending_millage,
        total_trip_cost: record.total_trip_cost,
        cost_per_km: record.cost_per_km,
        start_time: record.start_time,
        end_time: record.end_time,
        pickup_time: record.pickup_time,
        created_at: record.created_at,
        updated_at: record.updated_at,
      };

      processedDispatches.push(processedRecord);
      console.log(`Processed dispatch ID: ${id}`);
    } catch (error) {
      // Log faulty dispatch with error message
      faultyDispatches.push({ ...record, error: error.message });
      console.error(`Failed to process dispatch ID ${record.id}: ${error.message}`);
    }
  }

  // Write processed dispatches to CSV
  writeToCSV(processedDispatchCSVPath, processedDispatches, [
    'id', 'dispatch_code', 'trip_id', 'vehicle_id', 'driver_id', 'status', 
    'securityCode', 'starting_millage', 'ending_millage', 'total_trip_cost', 
    'cost_per_km', 'start_time', 'end_time', 'pickup_time', 'created_at', 'updated_at',
  ]);

  // Write faulty dispatches to CSV
  writeToCSV(faultyDispatchCSVPath, faultyDispatches, [
    'id', 'dispatch_code', 'trip_id', 'vehicle_id', 'driver_id', 'status', 
    'securityCode', 'starting_millage', 'ending_millage', 'total_trip_cost', 
    'cost_per_km', 'start_time', 'end_time', 'pickup_time', 'created_at', 'updated_at', 'error',
  ]);

  console.log('Processing completed.');
  await prisma.$disconnect();
};

// Run the processing function
// processDispatches().catch(async (error) => {
//   console.error('Processing failed:', error);
//   await prisma.$disconnect();
//   process.exit(1);
// });

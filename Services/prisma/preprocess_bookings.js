const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// File paths
const bookingsFilePath = path.resolve(__dirname, 'migration_data/complete_bookings.csv');
const processedBookingsFilePath = path.resolve(__dirname, 'migration_data/processed_complete_bookings.csv');
const faultyBookingsFilePath = path.resolve(__dirname, 'migration_data/faulty_bookings.csv');

// Helper: Load bookings from CSV
async function loadBookingsFromCSV() {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(bookingsFilePath)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => resolve(results))
            .on('error', (error) => reject(error));
    });
}

// Helper: Write processed bookings to CSV
async function writeProcessedBookingsToCSV(bookings) {
    const header = 'id,old_id,userId,route_id,stage_id,is_dispatched,status,created_at,trip_date\n';
    const rows = bookings.map(booking =>
        `${booking.id},${booking.old_id},${booking.userId},${booking.route_id},${booking.stage_id},${booking.is_dispatched},${booking.status},${booking.created_at.toISOString()},${booking.trip_date.toISOString()}`
    ).join('\n');

    try {
        fs.writeFileSync(processedBookingsFilePath, header + rows, { encoding: 'utf8' });
        console.log('Processed bookings have been written to processed_bookings.csv.');
    } catch (error) {
        console.error('Error writing processed bookings to CSV:', error);
    }
}

//faulty records:
async function writeFaultyBookingsToCSV(bookings) {
    const header = 'id,passenger_id,shuttle_route_id,drop_off_id,create_date,travel_date,issue\n';
    const rows = bookings.map(booking =>
        `${booking.id},${booking.passenger_id},${booking.shuttle_route_id},${booking.drop_off_id},${booking.create_date},${booking.travel_date},${booking.issue}`
    ).join('\n');

    try {
        fs.writeFileSync(faultyBookingsFilePath, header + rows, { encoding: 'utf8' });
        console.log('Faulty bookings have been written to faulty_bookings.csv.');
    } catch (error) {
        console.error('Error writing faulty bookings to CSV:', error);
    }
}

// Processor Function
async function processBookings() {
    try {
        const bookings = await loadBookingsFromCSV();
        const processedBookings = [];
        const faultyBookings = [];

        for (const booking of bookings) {
            try {
                // Find the user based on old_id (passenger_id from the file)
                const users = await prisma.user.findMany({
                    where: { old_id: `${booking.passenger_id}` }
                });
                if (!users) {
                    console.error(`User not found for passenger_id: ${booking.passenger_id}`);
                    continue;
                }
                const user = users[0];
                console.log("user:",user)

                // Find the route based on old_id (shuttle_route_id from the file)
                const routes = await prisma.route.findMany({
                    where: { old_id: `${booking.shuttle_route_id}` }
                });
                if (!routes) {
                    console.error(`Route not found for shuttle_route_id: ${booking.shuttle_route_id}`);
                    continue;
                }
                const route = routes[0];
                console.log("route:",route)

                // Find the stage based on old_id (drop_off_id from the file)
                const stages = await prisma.stage.findMany({
                    where: { old_id: `${booking.drop_off_id}` }
                });
                if (!stages) {
                    console.error(`Stage not found for drop_off_id: ${booking.drop_off_id}`);
                    continue;
                }
                const stage = stages[0];
                console.log("stage:",stage)

                // Transform the booking record to match the new schema
                const newBooking = {
                    id: uuidv4(),
                    old_id: booking.id,
                    userId: user.id,
                    route_id: route.id,
                    stage_id: stage.id,
                    is_dispatched: true,
                    status: 'COMPLETED',
                    created_at: new Date(booking.create_date),
                    trip_date: new Date(booking.travel_date),
                };

                processedBookings.push(newBooking);
                console.log(`Processed booking: ${newBooking.id}`);
            } catch (error) {
                console.error(`Error processing booking with id: ${booking.id}`, error);
                faultyBookings.push({ ...booking, issue: error.message });
            }
        }

        // Write the processed bookings to CSV
        await writeProcessedBookingsToCSV(processedBookings);

        console.log('Booking processing completed successfully.');
    } catch (error) {
        console.error('Error processing bookings:', error);
    } finally {
        await prisma.$disconnect();
    }
}

// Run the processor function
processBookings().catch(error => {
    console.error('Processing failed:', error);
    prisma.$disconnect();
});

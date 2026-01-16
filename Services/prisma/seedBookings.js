const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
const { SentryErrorLogging } = require('../utils/exceptionHandler'); // Ensure this utility is available

const prisma = new PrismaClient();

// Utility function to write data to CSV
const writeToCSV = async (data, filename) => {
    if (data.length === 0) return; // Skip if no data
    const csvContent = data.map(row => {
        return Object.values(row).map(value => `"${value}"`).join(',');
    }).join('\n');

    const header = Object.keys(data[0]).join(',') + '\n'; // CSV header
    fs.writeFileSync(path.join(__dirname, filename), header + csvContent);
};

// Function to generate a random string
const generateRandomString = (length) => {
    let result = '';
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

// Function to seed bookings and create trips
const seedBookingsAndCreateTrips = async () => {
    const bookings = [];
    const faultyBookings = [];

    // Read bookings from CSV
    fs.createReadStream(path.join(__dirname, 'migration_data/bookings.csv'))
        .pipe(csv())
        .on('data', (data) => {
            bookings.push(data);
        })
        .on('end', async () => {
            // Process each booking
            for (const booking of bookings) {
                try {

                    console.log("Booking:", booking)

                    const tripDate = booking.trip_date 
                    ? new Date(booking.trip_date.replace(' ', 'T')) 
                    : null;
                
                    // Create booking in the database
                    await prisma.bookings.create({
                        data: {
                            old_id: `${booking.old_id}`,
                            user: {
                                connect:{
                                    id: booking.userId,
                                }
                            },
                            route: {
                                connect:{
                                    id: booking.route_id,
                                }
                            },
                            stage: {
                                connect:{
                                    id: booking.stage_id,
                                }
                            },
                            is_dispatched:true,
                            trip_date:tripDate,
                            status: booking.status || 'NEW',
                            created_at: new Date(),
                            updated_at: new Date(),
                        },
                    });

                    console.log(`Booking created for user ${booking.userId} on route ${booking.route_id}.`);

                } catch (error) {
                    console.error(`Error creating booking for user ${booking.userId}:`, error);
                    SentryErrorLogging(error);
                    faultyBookings.push(booking); // Store faulty booking records
                }
            }

            // Write faulty bookings to CSV if any
            await writeToCSV(faultyBookings, 'migration_data/faulty_bookings.csv');

            console.log('Bookings seeding completed.');

            // Create trips based on new bookings
            await createTrips();
        });
};

// Function to create trips based on bookings
const createTrips = async () => {
    console.log('Creating trips based on new bookings.');

    const newBookings = await prisma.bookings.findMany({
        where: { status: 'NEW' }, // Adjust based on your criteria
        include: { route: true, user: true, stage: true },
    });

    const trips = [];
    const unassignedBookings = [];

    for (const booking of newBookings) {
        const tripDate = booking.trip_date; // Assuming all bookings have the same trip_date
        let trip;

        // Check for existing inbound trip
        trip = await prisma.trip.findFirst({
            where: {
                trip_date: tripDate,
                route_id: booking.route_id,
                trip_leg: 'INBOUND', // Check for INBOUND trips
            },
        });

        if (trip) {
            // If an inbound trip exists, connect the booking to the trip
            await prisma.trip.update({
                where: { id: trip.id },
                data: {
                    bookings: {
                        connect: { id: booking.id },
                    },
                },
            });
            console.log(`Booking ${booking.id} assigned to existing inbound trip ${trip.id}.`);
            continue; // Move to the next booking
        }

        // Check for existing outbound trip
        trip = await prisma.trip.findFirst({
            where: {
                trip_date: tripDate,
                route_id: booking.route_id,
                trip_leg: 'OUTBOUND', // Check for OUTBOUND trips
            },
        });

        if (trip) {
            // If an outbound trip exists, connect the booking to the trip
            await prisma.trip.update({
                where: { id: trip.id },
                data: {
                    bookings: {
                        connect: { id: booking.id },
                    },
                },
            });
            console.log(`Booking ${booking.id} assigned to existing outbound trip ${trip.id}.`);
        } else {
            // Create a new trip if no existing trips are found for inbound or outbound
            trip = await prisma.trip.create({
                data: {
                    trip_code: `trip_${generateRandomString(5)}`,
                    trip_date: tripDate,
                    route: { connect: { id: booking.route_id } },
                    trip_status: 'NEW',
                    created_at: new Date(),
                    bookings: { connect: { id: booking.id } },
                    trip_leg: 'OUTBOUND', // Default to OUTBOUND for new trips; adjust as necessary
                },
            });
            console.log(`New trip created with ID ${trip.id} for booking ${booking.id}.`);
            trips.push(trip);
        }
    }

    // Collect unassigned bookings (those that were created but not linked to any trip)
    for (const booking of newBookings) {
        const isAssigned = await prisma.trip.findMany({
            where: {
                bookings: { some: { id: booking.id } },
            },
        });

        if (isAssigned.length === 0) {
            unassignedBookings.push(booking);
        }
    }

    // Write unassigned bookings to CSV if any
    await writeToCSV(unassignedBookings, 'unassigned_bookings.csv');

    // Write trips to CSV
    await writeToCSV(trips, 'trips.csv');

    console.log('Trips created and saved to trips.csv.');
};


// Execute the script
// seedBookingsAndCreateTrips()
//     .catch((e) => {
//         console.error(e);
//     })
//     .finally(async () => {
//         await prisma.$disconnect();
//     });

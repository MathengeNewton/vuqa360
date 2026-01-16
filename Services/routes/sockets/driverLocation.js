const { SentryErrorLogging } = require('../../utils/exceptionHandler');
const jwt = require('jsonwebtoken');
const { verifyAdmin } = require('../../utils/tokenAuthentication');

// Helper function to verify if an object is empty
function isEmpty(obj) {
    return obj == null || (typeof obj === 'object' && Object.keys(obj).length === 0);
}

// Function to verify WebSocket token
function verifyTripWebSocketToken(token) {
    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

        if (!isEmpty(decodedToken) && decodedToken.tokenHash) {
            const token = decodedToken.tokenHash.split('///');
            const dispatchId = token[0];
            const tripDispatchCode = token[1];

            return {
                valid: true,
                dispatchID: dispatchId,
                dispatchCode: tripDispatchCode,
            };
        } else {
            return { valid: false };
        }
    } catch (error) {
        SentryErrorLogging(error);
        return { valid: false };
    }
}


function DriverLocationSocket(fastify, options, done) {
    fastify.get('/ws/track', { websocket: true }, (connection, req) => {
        console.log("connect")
        const token = req.headers['authorization']?.replace('Bearer ', '');

        if (!token) {
            if (connection && typeof connection.send === 'function') {
                connection.send(JSON.stringify({ error: 'Unauthorized access' }));
                connection.close();
            }
            return;
        }

        const tripDetails = verifyTripWebSocketToken(token);

        connection.on('message', async (message) => {
            try {
                const data = JSON.parse(message);
                console.log('data data:', data);
                await req.prisma.TripPathCoordinates.create({
                    data: {
                        dispatch: {
                            connect: {
                                id: tripDetails.dispatchID
                            }
                        },
                        lat: `${data.lat}`,
                        lng: `${data.lng}`,
                        distance_travelled: `${data.distance_travelled}`,
                    }
                });

                // await req.prisma.dispatch.update({
                //     where: { id:  tripDetails.dispatchID },
                //     data: {
                //         tracked_trip_length: data.distance_traveled
                //     }
                // });

                fastify.websocketServer.clients.forEach(client => {
                    if (client.readyState === client.OPEN) {
                        client.send(JSON.stringify({
                            dispatchID: tripDetails.dispatchID,
                            lat: data.lat,
                            lng: data.lng,
                            distance_travelled: data.distance_travelled
                        }));
                    }
                });

                connection.send(JSON.stringify({ received: true }));

            } catch (e) {
                console.log("socket error: " + e);
                SentryErrorLogging(e);
                connection.send(JSON.stringify({ error: e.message }));
            }
        });

        connection.on('close', () => {
            console.log('Connection closed');
        });

        connection.on('error', (err) => {
            console.error('WebSocket error:', err);
            connection.close();
        });
    });

    fastify.get('/ws/trip-data', { websocket: true }, (connection, req) => {
        try {
            const token = req.headers['authorization']?.replace('Bearer ', '');
    
            if (!token) {
                connection.send(JSON.stringify({ error: 'Unauthorized access' }));
                connection.close();
                return;
            }
    
            const tripDetails = verifyTripWebSocketToken(token);
            console.log("tripDetails:", tripDetails);
    
            let previousDispatchDetails = null; // Initialize to store previous state
    
            setInterval(async () => {
                try {
                    const dispatchDetails = await req.prisma.dispatch.findUnique({
                        where: { id: tripDetails.dispatchID },
                        include: {
                            trip: {
                                include: {
                                    route: true,
                                    bookings: {
                                        include: {
                                            booking: {
                                                include: {
                                                    user: {
                                                        select: { username: true },
                                                    },
                                                    stage: true,
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    });
    
                    if (!dispatchDetails) {
                        connection.send(
                            JSON.stringify({ error: 'Trip details unavailable.' })
                        );
                        return;
                    }
    
                    // Group bookings by stages
                    const groupedStages = dispatchDetails.trip.bookings.reduce(
                        (stages, booking) => {
                            const stage = booking.booking.stage;
    
                            if (!stage) return stages; // Skip if no stage is found for the booking
    
                            if (!stages[stage.id]) {
                                stages[stage.id] = {
                                    id: stage.id,
                                    name: stage.name,
                                    distance_from_source: stage.distance_from_source,
                                    bookings: [],
                                };
                            }
    
                            stages[stage.id].bookings.push({
                                booking_id: booking.booking.id,
                                username: booking.booking?.user?.username,
                                status: booking.booking?.status,
                            });
    
                            return stages;
                        },
                        {}
                    );
    
                    // Convert stages object to array
                    const stagesArray = Object.values(groupedStages);
    
                    // Create the current dispatch details object
                    const currentDispatchDetails = {
                        onboard: dispatchDetails.trip.bookings.filter(
                            (b) => b.booking.status === 'ONBOARD'
                        ).length,
                        noshows: dispatchDetails.trip.bookings.filter(
                            (b) => b.booking.status === 'NO_SHOWS'
                        ).length,
                        total: dispatchDetails.trip.bookings.length,
                        no_bookings: dispatchDetails.trip.bookings.filter(
                            (b) => b.booking.status === 'NO_BOOKING'
                        ).length,
                        stages: stagesArray, // Grouped stages added here
                        tracked_trip_length: dispatchDetails.tracked_trip_length,
                    };
    
                    // Only send data if there's a change from the previous state
                    if (
                        JSON.stringify(previousDispatchDetails) !==
                        JSON.stringify(currentDispatchDetails)
                    ) {
                        connection.send(
                            JSON.stringify({
                                received: true,
                                message: 'Trip details updated',
                                tripDetails: currentDispatchDetails,
                            })
                        );
                        // Update previous state
                        previousDispatchDetails = currentDispatchDetails;
                    }
                } catch (error) {
                    console.error('Error fetching trip data:', error);
                    connection.send(
                        JSON.stringify({
                            error: 'An error occurred while fetching trip details',
                        })
                    );
                    SentryErrorLogging(error);
                }
            }, 1000);
    
            connection.on('close', () => {
                console.log('WebSocket connection closed');
            });
        } catch (error) {
            console.error('Error:', error);
            SentryErrorLogging(error);
        }
    });
    
    

            // New WebSocket endpoint for broadcasting live location updates
            fastify.get('/ws/update', { websocket: true }, (connection, req) => {
                console.log('Client connected to live updates');

                connection.on('message', async (message) => {
                    try {
                        const { dispatchId } = JSON.parse(message);
                        if (!dispatchId) {
                            connection.send(JSON.stringify({ error: 'dispatchId is required' }));
                            return;
                        }

                        // Fetch the latest location for the given dispatchId
                        const dispatch = await req.prisma.dispatch.findUnique({
                            where: { id: dispatchId },
                            include: {
                                tripPathCoordinates: {
                                    select: {
                                        lat: true,
                                        lng: true,
                                        distance_travelled: true,
                                        created_at: true,
                                    },
                                    orderBy: { created_at: 'desc' },
                                    take: 1,
                                },
                            },
                        });

                        if (!dispatch) {
                            connection.send(JSON.stringify({ error: 'Dispatch not found' }));
                            return;
                        }

                        const lastLocation = dispatch.tripPathCoordinates.length > 0
                            ? {
                                lat: dispatch.tripPathCoordinates[0].lat,
                                lng: dispatch.tripPathCoordinates[0].lng,
                                distance_travelled: dispatch.tripPathCoordinates[0].distance_travelled,
                                created_at: dispatch.tripPathCoordinates[0].created_at,
                            }
                            : null;

                        connection.send(JSON.stringify({
                            dispatchId,
                            liveLocation: lastLocation,
                        }));
                    } catch (error) {
                        console.error('Error in /ws/update:', error);
                        connection.send(JSON.stringify({ error: 'Failed to fetch dispatch location' }));
                    }
                });

                connection.on('close', () => {
                    console.log('Update connection closed');
                });

                connection.on('error', (err) => {
                    console.error('WebSocket error:', err);
                    connection.close();
                });
            });

    fastify.get('/ws/liveDispatch', { websocket: true }, async (connection, req) => {
        try {
            const today = new Date();
            const startOfDay = new Date(today.setHours(0, 0, 0, 0));
            const endOfDay = new Date(today.setHours(23, 59, 59, 999));
    
            const dispatches = await req.prisma.dispatch.findMany({
                where: {
                    status: {
                        in: ['ACTIVE', 'DISPATCHED'],
                    },
                    // created_at: {
                    //     gte: startOfDay,
                    //     lte: endOfDay,
                    // }
                },
                include: {
                    trip: {
                        include: {
                            route: true
                        }
                    },
                    driver: {
                        select: {
                            id: true,
                            username: true,
                            email: true,
                        }
                    },
                    vehicle: true,
                    tripPathCoordinates: {
                        select: {
                            lat: true,
                            lng: true,
                            distance_travelled: true,
                            created_at: true,
                        },
                        orderBy: {
                            created_at: 'desc', 
                        },
                        take: 1,
                    },
                }
            });
    
            const dispatchDataWithLocation = dispatches.map(dispatch => ({
                ...dispatch,
                liveLocation: dispatch.tripPathCoordinates.length > 0 ? {
                    lat: dispatch.tripPathCoordinates[0].lat,
                    lng: dispatch.tripPathCoordinates[0].lng,
                    distance_travelled: dispatch.tripPathCoordinates[0].distance_travelled
                } : null
            }));
    
            console.log('Fetched dispatches with locations:', dispatchDataWithLocation);
    
            connection.send(JSON.stringify({ dispatchDataWithLocation }));
    
            connection.on('close', () => {
                console.log('Connection closed');
            });
    
            connection.on('error', (err) => {
                console.error('WebSocket error:', err);
                connection.close();
            });
    
        } catch (error) {
            console.error('Error fetching dispatches:', error);
            connection.send(JSON.stringify({ error: 'Failed to fetch dispatches' }));
            connection.close();
        }
    });

    fastify.get('/ws/report', { websocket: true }, async (connection, req) => {
        // const token = req.headers['authorization']?.replace('Bearer ', '');
    
        // if (!token) {
        //     // if (connection && typeof connection.send === 'function') {
        //         connection.send(JSON.stringify({ error: 'Unauthorized access' }));
        //         connection.close();
        //     // }
        //     return;
        // }
    
       
    
        connection.on('message', async (message) => {
            try {
                const requestData = JSON.parse(message);
                const reportType = requestData.reportType;
                console.log("requestData:", requestData)
    
                if (!reportType) {
                    connection.send(JSON.stringify({ error: 'Report type not specified' }));
                    return;
                }
    
                let reportData;
                console.log("Socket Hit tier 2")
    
                // Handle different report types based on the flag
                switch (reportType) {
                    case 'trip':
                        reportData = await fetchTripReport(req);
                        break;
    
                    case 'dispatch':
                        reportData = await fetchDispatchReport(req);
                        break;
    
                    case 'bookings':
                        reportData = await fetchBookingReport(req);
                        break;
    
                    default:
                        connection.send(JSON.stringify({ error: 'Invalid report type' }));
                        return;
                }
                console.log("reportData: ", reportData)
    
                connection.send(JSON.stringify({ report: reportData }));
    
            } catch (error) {
                console.error('Error processing report request:', error);
                connection.send(JSON.stringify({ error: 'Failed to process report request' }));
            }
        });
    
        connection.on('close', () => {
            console.log('Connection closed');
        });
    
        connection.on('error', (err) => {
            console.error('WebSocket error:', err);
            connection.close();
        });
    });
    
    async function fetchTripReport(req) {
        const tripReport = await req.prisma.trip.findMany({
            include: {
                route: true,
                dispatch: {
                    include: {
                        tripPathCoordinates: true,
                        driver: true,
                        vehicle: true,
                    }
                },
                tripBookings: {
                    include: {
                        bookings: {
                            include: {
                                user: true,
                                stage: true
                            }
                        }
                    }
                }
            }
        });
    
        if (!tripReport) throw new Error('Trip not found');
    
        return {
            trip_code: tripReport.trip_code,
            trip_date: tripReport.trip_date,
            route: {
                start_point: tripReport.route.start_point,
                end_point: tripReport.route.end_point,
                route_code: tripReport.route.route_code,
            },
            dispatch: tripReport.dispatch.map(dispatch => ({
                dispatch_code: dispatch.dispatch_code,
                driver: {
                    name: dispatch.driver?.username,
                    email: dispatch.driver?.email
                },
                vehicle: {
                    registration: dispatch.vehicle.registration,
                    capacity: dispatch.vehicle.capacity
                },
                tracked_trip_length: dispatch.tracked_trip_length,
                tripPathCoordinates: dispatch.tripPathCoordinates.map(coord => ({
                    lat: coord.lat,
                    lng: coord.lng,
                    distance_travelled: coord.distance_travelled
                }))
            })),
            bookings: tripReport.tripBookings.map(booking => ({
                user: {
                    username: booking.bookings.user.username,
                    email: booking.bookings.user.email
                },
                stage: booking.bookings.stage.name,
                trip_type: booking.bookings.trip_type,
                distance_traveled: booking.bookings.distance_traveled,
                status: booking.bookings.status,
            }))
        };
    }
    
    async function fetchDispatchReport( req) {
        const dispatchReport = await req.prisma.dispatch.findMany({
            include: {
                driver: true,
                vehicle: true,
                tripPathCoordinates: true
            }
        });
    
        if (!dispatchReport.length) throw new Error('Dispatch not found');
    
        return dispatchReport.map(dispatch => ({
            dispatch_code: dispatch.dispatch_code,
            driver: {
                name: dispatch.driver?.username,
                email: dispatch.driver?.email
            },
            vehicle: {
                registration: dispatch.vehicle.registration,
                capacity: dispatch.vehicle.capacity
            },
            tracked_trip_length: dispatch.tracked_trip_length,
            tripPathCoordinates: dispatch.tripPathCoordinates.map(coord => ({
                lat: coord.lat,
                lng: coord.lng,
                distance_travelled: coord.distance_travelled
            }))
        }));
    }
    
    async function fetchBookingReport( req) {
        const bookingReport = await req.prisma.tripBookings.findMany({
            include: {
                bookings: {
                    include: {
                        user: true,
                        stage: true
                    }
                }
            }
        });
    
        if (!bookingReport.length) throw new Error('Bookings not found');
    
        return bookingReport.map(booking => ({
            user: {
                username: booking.bookings.user.username,
                email: booking.bookings.user.email
            },
            stage: booking.bookings.stage.name,
            trip_type: booking.bookings.trip_type,
            distance_traveled: booking.bookings.distance_traveled,
            status: booking.bookings.status
        }));
    }

    done();
}

module.exports = DriverLocationSocket;

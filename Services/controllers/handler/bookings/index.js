const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const { passengerDriverArrivalMailAlert, noShowMailAlert } = require("../../../mails/dispatchManagement")
const { queueMail } = require('../../../utils/Queues');
const { setHours, setMinutes } = require('date-fns');
const { createBooking, createNoBookingRecord } = require('../../../utils/createBookings');
const { prisma } = require('@prisma/client');

function isEmpty(obj) {
    return obj == null || (typeof obj === 'object' && Object.keys(obj).length === 0);
}
const capitalizeFirstLetter = (word) => {
    if (!word) return ''; // Handle empty strings
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
};
class BookingsHandler {

    async readBookings(req, res) {
        try {
            console.log('[readBookings] Incoming request:', req.query);
            const {
                clientId,
                routeId,
                startDate,
                endDate,
                session,
                status,
                routeType,
                searchQuery,
                sortBy = "trip_date",
                sortOrder = "desc"
            } = req.query;
            const filters = { clientId, routeId, startDate, endDate, session, status, routeType, searchQuery, sortBy, sortOrder };
            const formattedBookings = await require('../../../utils/bookings').getFilteredBookings(req.prisma, { ...filters }, console);
            console.log('[readBookings] Bookings returned:', formattedBookings.length);
            const routeMap = {};

            for (const booking of formattedBookings) {
                const route_code = booking.route_code || 'N/A';
                // You may want to reconstruct route_name as before, or just use route_code if that's all you have
                const route_name = booking.agency && booking.route_code
                    ? `${booking.route_code} (${booking.agency})`
                    : booking.route_code || 'N/A';

                if (!routeMap[route_code]) {
                    routeMap[route_code] = {
                        route_code,
                        route_name,
                        bookings: []
                    };
                }
                routeMap[route_code].bookings.push(booking);
            }
            const BOOKING_STATUSES = [
                "NEW",
                "RESERVED",
                "CONFIRMED",
                "ONBOARD",
                "COMPLETED",
                "NO_SHOW",
                "NO_BOOKING",
                "CANCELLED"
            ];

            const routeBreakdown = Object.values(routeMap).map(route => {
                const bookings = route.bookings;
                const statusCounts = {};
                for (const status of BOOKING_STATUSES) {
                    statusCounts[status.toLowerCase()] = bookings.filter(
                        b => (b.status || '').toUpperCase() === status
                    ).length;
                }
                return {
                    route_code: route.route_code,
                    route_name: route.route_name,
                    route_total: bookings.length,
                    ...statusCounts,
                    summary: {
                        total: bookings.length,
                        ...statusCounts
                    }
                };
            });

            console.log('[readBookings] Route breakdown:', routeBreakdown);

            return res.status(200).send({
                success: true,
                data: formattedBookings,
                routeBreakdown, // Add the route breakdown
            });
        } catch (error) {
            console.error(error);
            SentryErrorLogging(error);
            return res.status(500).send({
                success: false,
                message: 'Internal server error'
            });
        }
    }

    async readOtherBookings(req, res) {
        try {
            console.log('[readOtherBookings] Incoming request:', req.query);
            const {
                clientId,
                routeId,
                startDate,
                endDate,
                session,
                status,
                routeType,
                searchQuery,
                sortBy = "trip_date",
                sortOrder = "desc"
            } = req.query;
            const filters = { clientId, routeId, startDate, endDate, session, status, routeType, searchQuery, sortBy, sortOrder };
            const nonNewFilters = {
                ...filters,
                status: status ? status : { not: 'NEW' }
            };
            const formattedBookings = await require('../../../utils/bookings').getFilteredBookings(req.prisma, nonNewFilters, console);
            const routeMap = {};

            for (const booking of formattedBookings) {
                const route_code = booking.route_code || 'N/A';
                const route_name = booking.agency && booking.route_code
                    ? `${booking.route_code} (${booking.agency})`
                    : booking.route_code || 'N/A';

                if (!routeMap[route_code]) {
                    routeMap[route_code] = {
                        route_code,
                        route_name,
                        bookings: []
                    };
                }
                routeMap[route_code].bookings.push(booking);
            }

            const routeBreakdown = Object.values(routeMap).map(route => {
                const bookings = route.bookings;
                return {
                    route_code: route.route_code,
                    route_name: route.route_name,
                    new: bookings.filter(b => b.status === 'NEW').length, // Note: status casing may be 'New' from formattedBookings
                    summary: {
                        total: bookings.length,
                        active: bookings.filter(b => ['NEW'].includes(b.status)).length,
                        reserved: bookings.filter(b => ['Reserved'].includes(b.status)).length,
                        confirmed: bookings.filter(b => ['Confirmed'].includes(b.status)).length,
                        completed: bookings.filter(b => ['Completed'].includes(b.status)).length,
                    }
                };
            });

            return res.status(200).send({
                success: true,
                data: formattedBookings,
                routeBreakdown,
            });
        } catch (error) {
            console.error(error);
            SentryErrorLogging(error);
            return res.status(500).send({
                success: false,
                message: 'Internal server error'
            });
        }
    }

    async rateServiceAfterEveryTenTrips(req, res) {
        try {
            const { rating, comment } = req.body;
            const userId = req.user.id;

            if (!rating || rating < 1 || rating > 5) {
                return res.status(400).send({ details: 'Ensure you provide a valid rating between 1 and 5.' });
            }

            // Get unreviewed completed trips (up to 20)
           const unreviewedTrips = await req.prisma.bookings.findMany({
                where: {
                    userId,
                    review_id: null,
                    status: {
                        notIn: ['CANCELLED', 'NO_BOOKING', 'NO_SHOW']
                    }
                },
                orderBy: {
                    created_at: 'asc'
                }
            });

            // if (unreviewedTrips.length < 20) {
            //     return res.status(400).send({ 
            //         details: `You need ${20 - unreviewedTrips.length} more completed trips before you can submit a review.` 
            //     });
            // }

            // Create the feedback review
            const feedback = await req.prisma.bookingFeedback.create({
                data: {
                    rating: parseInt(rating),
                    comment,
                },
            });

            // Link the 20 completed trips to this review
            await req.prisma.bookings.updateMany({
                where: {
                    id: {
                        in: unreviewedTrips.map(trip => trip.id)
                    }
                },
                data: {
                    review_id: feedback.id
                }
            });

            return res.status(201).send({ 
                details: 'Thank you for your feedback on our service. We take every review very seriously.',
                reviewedTrips: unreviewedTrips.length
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async checkRatingThreshold(req, res) {
        try {
            const userId = req.user.id;

            // Count completed trips by the user
            // const completedTripsCount = await req.prisma.bookings.count({
            //     where: {
            //         userId,
            //         status: 'COMPLETED',
            //     },
            // });

            // Count completed bookings without a review_id (unreviewed trips)
            // const unreviewedTripsCount = await req.prisma.bookings.count({
            //     where: {
            //         userId,
            //         status: 'COMPLETED',
            //         review_id: null
            //     }
            // });

            // Check if user needs to submit a review (every 20 completed trips)
            // if (unreviewedTripsCount) {
            //     return res.status(200).send({ 
            //         requiresReview: true,
            //         completedTrips: completedTripsCount,
            //         unreviewedTrips: unreviewedTripsCount,
            //         message: 'You must submit a review after every trip.' 
            //     });
            // }

            return res.status(200).send({ 
                requiresReview: false,
                // completedTrips: completedTripsCount,
                // unreviewedTrips: unreviewedTripsCount,
                // tripsUntilNextReview: 20 - unreviewedTripsCount,
                // message: 'You need atleast one booking to make a review' 
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }


    async readBookingById(req, res) {
        try {
            const { id } = req.params;

            const booking = await req.prisma.Bookings.findUnique({
                where: { id },
                include: {
                    user: {
                        select: {
                            username: true,
                            email: true,
                            mobileNumber: true,
                        }
                    },
                    stage: true,
                    route: true,
                }
            });

            if (!booking) {
                return res.status(400).send({ details: 'Booking not found' });
            }

            // Flatten the structure if needed
            const bookingDetails = {
                id: booking.id,
                trip_date: booking.trip_date,
                booking_date: booking.created_at,
                booking_code: booking.code,
                trip_leg: booking.session || 'N/A',
                trip_code: booking.trip_code,
                route_code: booking.route?.route_code,
                route: booking.route,
                stage: booking.stage || "Unknown",
                route_length: booking.route?.estimate_length,
                booking_status: booking.status,
                start_point: booking.route.start_point,
                end_point: booking.route.end_point,
                start_point_coordinates: booking.route.start_point_coordinates,
                end_point_coordinates: booking.route.end_point_coordinates,
                estimate_length: booking.route.estimate_length,
                billing_length: booking.route.billing_length,
                username: booking.user.username,
                email: booking.user.email,
                mobileNumber: booking.user.mobileNumber,
                dispatch_id: booking.dispatch_id || null,
            };


            res.status(200).send({
                data: bookingDetails,
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error fetching booking by ID: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readDashBookingById(req, res) {
        try {
            const { id } = req.params;

            let userWhereClause = { id };

            const trips = await req.prisma.trip.findMany({
                where: userWhereClause,
                include: {
                    route: {
                        include: {
                            default_vehicle: true,
                            client: {
                                select: {
                                    id: true,
                                    name: true
                                }
                            }
                        }
                    },
                    bookings: {
                        include: {
                            booking: {
                                include: {
                                    user: {
                                        select: {
                                            username: true,
                                            email: true,
                                            mobileNumber: true,
                                            agency: {
                                                select: {
                                                    id: true,
                                                    name: true
                                                }
                                            }
                                        }
                                    },
                                    stage: {
                                        select: {
                                            name: true,
                                            distance_from_source: true
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            });

            const bookings = trips.flatMap(trip => {
                return trip.bookings.map(booking => {
                    const isMorningTrip = trip.trip_leg === 'inbound'; // Adjust based on your session type
                    const pickup = isMorningTrip ? booking.booking.stage.name : 'Work';
                    const dropoff = isMorningTrip ? 'Work' : booking.booking.stage.name;

                    return {
                        Name: booking.booking.user.username,
                        PickUp: pickup,
                        DropOff: dropoff,
                        Distance: booking.booking.stage.distance_from_source,
                        TravelDate: trip.trip_date,
                        Session: trip.trip_leg?.toLowerCase(),
                        Status: booking.booking.status,
                        TripCode: booking.trip_code,
                        Cost: trip.route?.estimate_length * trip.dispatch?.[0]?.cost_per_km || 0
                    };
                });
            });

            // Statistics calculation
            const totalBookings = bookings.length;
            const newBookingsCount = bookings.filter(booking => booking.Status === 'NEW').length;
            const noShowsCount = bookings.filter(booking => booking.Status === 'NO_SHOW').length;
            const cancelledCount = bookings.filter(booking => booking.Status === 'CANCELLED').length;

            const statistics = [
                { label: 'All', value: totalBookings },
                { label: 'New', value: newBookingsCount },
                { label: 'No Shows', value: noShowsCount },
                { label: 'Cancelled', value: cancelledCount },
            ];

            const tripDetails = trips.length ? {
                route: {
                    id: trips[0].route_id,
                    start_point: trips[0].route.start_point,
                    end_point: trips[0].route.end_point,
                },
            } : {};

            return { trip_details: tripDetails, bookings: bookings, statistics: statistics };
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }


    async createPassengerBooking(req, res) {
        try {
            const { route_id, stage_id, trip_date, advance_dates } = req.body;
            const { id } = req.user;

            if (!trip_date || !route_id || !stage_id) {
                return res.status(400).send({ details: 'Check your payload and try again.' });
            }

            console.log("[createPassengerBooking] trip_date: ", trip_date);
            console.log("[createPassengerBooking] advance_dates: ", advance_dates);

            // Validate dates   
            const allTripDates = [trip_date, ...(advance_dates || [])];

            // Call the shared booking function
            let create_booking = await createBooking({
                prisma: req.prisma,
                userId: id,
                routeId: route_id,
                stageId: stage_id,
                tripDates: allTripDates
            });
            if (create_booking.success) {
                return res.status(201).send({ details: 'Booking created successfully.' });
            }
            return res.status(400).send({ details: create_booking.message });

        } catch (error) {
            console.error(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readDriverLocation(req, res) {
        try {
            const { disatchId } = req.body;

            const locations = await req.prisma.TripPathCoordinates.findMany({
                where: {
                    dispatch_id: disatchId
                }, orderBy: {
                    created_at: 'desc'
                }, take: 1
            });

            return { locations };
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }


    // async cancelBooking(req, res) {
    //     try {
    //         const { bookingId } = req.body;
    //         const userId = req.user.id;

    //         const currentTime = new Date();
    //         const cutoffTime = setMinutes(setHours(new Date(), 18), 0);

    //         const booking = await req.prisma.bookings.findUnique({
    //             where: { id: bookingId },
    //             include: {
    //                 user: true,
    //             }
    //         });


    //         if (!booking || booking.userId !== userId) {
    //             return res.status(404).send({ details: 'Booking not found or does not belong to the user.' });
    //         }

    //         if (!isAfter(currentTime, cutoffTime)) {
    //             await req.prisma.bookings.update({
    //                 where: { id: bookingId },
    //                 data: {
    //                     status: 'NO_SHOW',
    //                 }
    //             });
    //             return res.status(200).send({ details: 'Booking marked as no show due to cancelation after stipulated time.' });
    //         }

    //         await req.prisma.bookings.update({
    //             where: { id: bookingId },
    //             data: {
    //                 status: 'CANCELlED'
    //             }
    //         });

    //         res.status(200).send({ details: 'Booking CANCELlED successfully' });
    //     } catch (error) {
    //         SentryErrorLogging(error);
    //         console.log("error: ", error);
    //         res.status(500).send({ details: 'Service currently unavailable' });
    //     }
    // }

    async cancelBooking(req, res) {
        try {
            const { bookingId } = req.body;
            const userId = req.user.id;

            // Fetch the booking details
            const booking = await req.prisma.bookings.findUnique({
                where: { id: bookingId },
                include: {
                    route: true,
                },
            });

            if (!booking || booking.userId !== userId) {
                return res.status(404).send({ details: 'Booking not found or does not belong to the user.' });
            }

            if (booking.route.route_type === 'REGULAR') {
                // Cancel only the selected booking and its paired INBOUND/OUTBOUND booking (code diff 1)
                const oppositeSession = booking.session === 'INBOUND' ? 'OUTBOUND' : 'INBOUND';
                // Find the paired booking
                const pairedBooking = await req.prisma.bookings.findFirst({
                    where: {
                        userId,
                        trip_date: booking.trip_date,
                        routeId: booking.routeId,
                        session: oppositeSession,
                        route: {
                            route_type: 'REGULAR',
                        },
                        code: {
                            in: [booking.code + 1, booking.code - 1],
                        },
                    },
                });

                const bookingsToCancel = [booking];
                if (pairedBooking) bookingsToCancel.push(pairedBooking);

                const updates = bookingsToCancel.map((bookingToCancel) =>
                    req.prisma.bookings.update({
                        where: { id: bookingToCancel.id },
                        data: {
                            status: 'CANCELLED',
                        },
                    })
                );

                await Promise.all(updates);
            } else if (booking.route.route_type === 'SECURITY') {
                // Cancel the single security booking
                await req.prisma.bookings.update({
                    where: { id: bookingId },
                    data: {
                        status: 'CANCELLED',
                    },
                });
            }

            res.status(200).send({ details: 'Booking cancelled successfully.' });
        } catch (error) {
            SentryErrorLogging(error);
            console.log('error: ', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async alightTrip(req, res) {
        try {
            const { dispatch_id, alighted_at } = req.body;
            const userId = req.user.id;
            const booking = await req.prisma.bookings.findFirst({
                where: {
                    userId: userId,
                    dispatch_id: dispatch_id
                }, include: {
                    dispatch: true
                }
            });

            if (!booking) {
                return res.status(404).send({ details: 'Booking not found.' });
            }

            if (booking.status === 'COMPLETED') {
                return res.status(404).send({ details: 'Trip already completed.' });
            }

            if (booking.dispatch.status !== 'ACTIVE') {
                return res.status(404).send({ details: 'Trip not started.' });
            }

            await req.prisma.bookings.update({
                where: { id: booking.id },
                data: {
                    status: 'COMPLETED',
                    alighted_at: alighted_at || '',
                    alight_time: new Date()
                }
            });

            res.status(200).send({ details: 'Trip Dispatch completed successfully.' });
        } catch (error) {
            SentryErrorLogging(error);
            console.log("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async boardTrip(req, res) {
        try {
            const { dispatch_id, boarded_at } = req.body;
            const user_id = req.user.id;

            // Find the dispatch by ID to verify it exists
            const dispatch = await req.prisma.dispatch.findFirst({
                where: { id: dispatch_id.trim() },
                include: { bookings: true },
            });

            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }

            const tripConnection = await req.prisma.bookings.findFirst({
                where: {
                    dispatch_id: dispatch.id,
                    user: { id: user_id },
                }
            });


            if (tripConnection) {

                await req.prisma.bookings.update({
                    where: { id: tripConnection.id },
                    data: {
                        status: 'ONBOARD',
                        boarded_at: boarded_at,
                        board_time: new Date()
                    },
                });

                return res.status(200).send({ details: 'Booking updated to ONBOARD.' });
            } else {

                await req.prisma.bookings.create({
                    data: {
                        userId: user_id,
                        status: 'NO_BOOKING',
                        boarded_at: boarded_at,
                        route_id: dispatch.trip.route_id,
                        trip_date: new Date(),
                        board_time: new Date(),
                        dispatch_id: dispatch.id
                    },
                });


                await req.prisma.userLogs.create({
                    data: {
                         user:{
                                connect:{
                                    id:user_id
                                }
                            },
                        action: "Onboarded to dispatch without code ",
                    },
                });

                return res.status(201).send({ details: 'New tripBooking created with NO_BOOKING status.' });
            }
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async boardTripViaCode(req, res) {
        try {
            const { trip_code, boarded_at, onBoardingDistance } = req.body;
            const { id } = req.user;

            if (!trip_code) {
                return res.status(400).send({ details: 'Ensure you have entered the trip code correctly.' });
            }

            // Fetch all dispatch records to inspect their IDs
            const _booking = await req.prisma.bookings.findFirst({
                where: {
                    trip_code: trip_code
                }, include: {
                    user: {
                        select: {
                            username: true,
                        }
                    }
                }
            });

            if (!_booking) return res.status(400).send({ details: 'Ensure you have the correct trip code.' });


            if (isEmpty(_booking)) {
                return res.status(400).send({ details: 'Ensure the dispatch id passed is correct an user exists to this route.' });
            }

            let booking_updated = async () => {
                await req.prisma.bookings.update({
                    where: { id: _booking.id },
                    data: {
                        status: 'ONBOARD',
                        boarded_at: boarded_at,
                        onBoardingDistance: parseFloat(onBoardingDistance),
                        updated_at: new Date(),
                        board_time: new Date()
                    },
                });
            }
            booking_updated();

            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: id } },
                    action: `Onboarded user ${_booking.user?.username} trip via trip code.`
                }
            })

            return res.status(200).send({ details: 'Passenger Onboarded successfuly.' });

        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async alightViaTripViaCode(req, res) {
        try {

            const { trip_code, alighted_at, offBoardDistance } = req.body;

            const { id } = req.user;

            if (!trip_code) {
                return res.status(400).send({ details: 'Ensure you have entered the trip code correctly.' });
            }

            // Fetch all dispatch records to inspect their IDs
            const _booking = await req.prisma.bookings.findFirst({
                where: {
                    trip_code: trip_code,
                }, include: {
                    user: {
                        select: {
                            username: true,
                        }
                    }
                }
            });

            if (isEmpty(_booking)) {
                console.log("Dispatch not found for trip code:", trip_code);
                return res.status(404).send({ details: 'Check trip code entered and try again.' });
            }

            await req.prisma.bookings.update({
                where: { id: _booking.id },
                data: {
                    status: 'COMPLETED',
                    updated_at: new Date(),
                    offBoardDistance: parseFloat(offBoardDistance),
                    alighted_at: alighted_at,
                    alight_time: new Date()
                },
            });

            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: id } },
                    action: `user ${_booking.user?.username} alighted from trip via trip code.`

                }
            })

            return res.status(200).send({ details: 'Passenger alighted.' });

        } catch (error) {
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async markBookingAsNoShow(req, res) {
        try {
            const { booking_id } = req.body;
            const { id } = req.user;

            if (!booking_id) {
                return res.status(400).send({ details: 'Ensure the booking_id is passed.' });
            }

            // Fetch all dispatch records to inspect their IDs
            const _booking = await req.prisma.bookings.findFirst({
                where: {
                    id: booking_id,
                }, select: {
                    user: {
                        select: {
                            username: true,
                            email: true,
                        }
                    }
                }
            });

            if (isEmpty(_booking)) {
                return res.status(404).send({ details: 'Check booking id passed and try again.' });
            }

            await req.prisma.bookings.update({
                where: { id: booking_id },
                data: {
                    status: 'NO_SHOW',
                    updated_at: new Date(),
                },
            });

            await req.prisma.UserLogs.create({
                data: {
                    user: { connect: { id: id } },
                    action: `Booking for user ${_booking.user?.username} marked as no show.`
                }
            })

            return res.status(200).send({ details: 'request successfuly.' });

        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async driverArriveAtStageHandler(req, res) {
        try {
            const { dispatch_id, stage_id } = req.body;

            if (!dispatch_id || !stage_id) {
                return res.status(400).send({ details: 'Ensure booking_id, dispatch_id, and stage_id are passed.' });
            }

            const fetch_stage = await req.prisma.stage.findFirst({
                where: {
                    id: stage_id
                }
            });

            const dispatch_selected = await req.prisma.Dispatch.findFirst({
                where: {
                    id: dispatch_id
                }, include: {
                    bookings: true
                }
            });

            if (isEmpty(fetch_stage)) return res.status(400).send({ details: 'Ensure the stage id passed is correct.' });

            if (dispatch_selected.status !== 'ACTIVE') return res.status(400).send({ details: 'Ensure the dispatch is active.' });


            if (!dispatch_selected.bookings?.length) return res.status(404).send({ details: 'No bookings in stage.' });

            await req.prisma.UserLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Driver arrived at stage ${fetch_stage.name} for dispatch ${dispatch_selected.dispatch}`
                }
            });

            return res.status(200).send({
                details: 'Request successfully completed.',
            });

        } catch (error) {
            SentryErrorLogging(error);
            console.error('Error:', error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }


    async boardTripViaUserIndexNumber(req, res) {
        try {
            const { index_number, dispatch_id, boarded_at, stage_id, onBoardingDistance } = req.body;
            console.log("Input from deviced:", req.body);

            if (!index_number || !dispatch_id) {
                return res.status(400).send({ details: 'Ensure both index number and dispatch ID are provided.' });
            }

            // Check if the user exists by index number
            const user = await req.prisma.user.findFirst({
                where: {
                    index_no: index_number
                }, include: {
                    agency: true
                }
            });

            console.log("User Selected:", user)

            const dispatch = await req.prisma.Dispatch.findFirst({
                where: {
                    id: dispatch_id
                }, include: {
                    trip: {
                        include: {
                            route: true,

                        }
                    }
                }
            });


            // if(dispatch.status !== 'ACTIVE'){
            //     return res.status(400).send({ details: 'Ensure the dispatch is active.' });
            // }

            if (!user) {
                return res.status(400).send({ details: 'User not found. Check the index number and try again.' });
            }

            // Check if the user is associated with any booking under the given dispatch ID
            const booking = await req.prisma.bookings.findFirst({
                where: {
                    userId: user.id,
                    dispatch_id: dispatch_id
                },
                include: {
                    route: true,
                    user: {
                        select: {
                            username: true,
                            id: true,
                        }
                    },
                    dispatch: true
                },
            });



            if (isEmpty(booking)) {


                if (user.agencyId === dispatch.trip.route.agency_id || user.agency.parentAgencyId === dispatch.trip.route.agency_id) {
                    const session = dispatch.trip?.trip_leg === "INBOUND" ? 'INBOUND' : dispatch.trip?.trip_leg === "OUTBOUND" ? 'OUTBOUND' : 'SECURITY';
                    await createNoBookingRecord({
                        prisma: req.prisma,
                        dispatch_id: dispatch_id,
                        trip_id: dispatch.trip?.id,
                        userId: user.id,
                        onBoardingDistance: onBoardingDistance,
                        routeId: dispatch.trip?.route?.id,
                        session: session,
                        boarded_at: boarded_at,
                        trip_date: dispatch.trip?.trip_date,
                        stage_id: stage_id || null
                    })
                    return res.status(200).send({ details: 'Passenger onboarded with no code booking.' });
                }
                return res.status(400).send({
                    details: 'Ensure the user belongs to the organisation.',
                });
            }
            if (booking.status === "NO_BOOKING" || booking.status === "NO_SHOW") {
                await req.prisma.bookings.update({
                    where: { id: booking.id },
                    data: {
                        updated_at: new Date(),
                        boarded_at: boarded_at,
                        onBoardingDistance: parseFloat(onBoardingDistance),
                        board_time: new Date()
                    },
                });
            } else {

                console.log("Booking selected:", booking)
                await req.prisma.bookings.update({
                    where: { id: booking.id },
                    data: {
                        status: 'ONBOARD',
                        updated_at: new Date(),
                        boarded_at: boarded_at,
                        onBoardingDistance: parseFloat(onBoardingDistance),
                        board_time: new Date()
                    },
                });

            }

            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Onboarded user ${booking.user?.username} trip via user index number.`
                }
            })

            return res.status(200).send({ details: 'Passenger onboarded successfully.' });
        } catch (error) {
            console.error('ErrorErrorErrorErrorError:', error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async offBoardTripViaUserIndexNumber(req, res) {
        try {
            const { index_number, dispatch_id, alighted_at, offBoardDistance } = req.body;

            if (!index_number || !dispatch_id) {
                return res.status(400).send({ details: 'Ensure both index number and dispatch ID are provided.' });
            }

            // Check if the user exists by index number
            const user = await req.prisma.user.findFirst({
                where: { index_no: index_number }, // Ensure `index_no` matches the expected type
            });

            if (!user) {
                return res.status(400).send({ details: 'User not found. Check the index number and try again.' });
            }

            // Check if the user is associated with any booking under the given dispatch ID
            const booking = await req.prisma.bookings.findFirst({
                where: {
                    user: {
                        index_no: index_number, // Ensure `index_no` is being treated as BigInt
                    },
                    dispatch_id: dispatch_id,
                },
                include: {
                    user: {
                        select: {
                            username: true,
                            id: true,
                        },
                    },
                    dispatch: true
                },
            });
            if (isEmpty(booking)) {
                return res.status(400).send({
                    details: 'User is not associated with the provided dispatch ID. Verify and try again.',
                });
            }
            if (booking.status === "NO_SHOW" || booking.status === "NO_BOOKING") {
                await req.prisma.bookings.update({
                    where: { id: booking.id },
                    data: {
                        updated_at: new Date(),
                        offBoardDistance: parseFloat(offBoardDistance),
                        alighted_at: alighted_at,
                        alight_time: new Date()
                    },
                });
            } else {
                await req.prisma.bookings.update({
                    where: { id: booking.id },
                    data: {
                        status: 'COMPLETED',
                        updated_at: new Date(),
                        offBoardDistance: parseFloat(offBoardDistance),
                        alighted_at: alighted_at,
                        alight_time: new Date()
                    },
                });
            }


            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Offboarded user ${booking.user?.username} via user index number.`
                }
            })

            return res.status(200).send({ details: 'Passenger offboarded successfully.' });
        } catch (error) {
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async fetchRoutes(req, res) {
        try {
            // Fetch user and agency info
            const userAgency = await req.prisma.User.findUnique({
                where: { id: req.user.id },
                include: { agency: true },
            });

            if (!userAgency || !userAgency.agency) {
                return res.status(400).send('User is not associated with any agency.');
            }

            const agency = userAgency.agency;
            const agencyId = agency.parentAgencyId || agency.id;

            // Build route filter
            const routeWhere = {
                status: 'ACTIVE',
                agency_id: agencyId,
            };

            // If agencyType is REGULAR, exclude SECURITY routes
            if (userAgency.account_type === 'REGULAR') {
                routeWhere.route_type = { not: 'SECURITY' };
            }

            // Fetch routes
            const routesData = await req.prisma.Route.findMany({
                where: routeWhere,
                include: {
                    stages: true,
                },
            });

            const routesWithStages = routesData.filter(route => route.stages && route.stages.length > 0);

            const formattedRoutes = routesWithStages.map(route => ({
                routeId: route.id,
                routeCode: route.route_code,
                startPoint: route.start_point,
                rout_type: route.route_type,
                endPoint: route.end_point,
                estimate_length: route.estimate_length,
                billing_length: route.billing_length,
                vehicleId: route.vehicle_id,
                stages: route.stages.map(stage => ({
                    stageId: stage.id,
                    stageName: stage.name,
                    coordinates: stage.coordinates,
                    sequence: stage.sequence,
                })),
            }));

            // const now = new Date();
            // const kenyanHour = now.getHours();
            let routesToReturn = formattedRoutes;

            // console.log("kenyanHour:", kenyanHour)

            // if (kenyanHour >= 18) {
            //     routesToReturn = formattedRoutes.filter(route => route.rout_type === 'SECURITY');
            // }

            return res.status(200).send({ routes: routesToReturn });
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Failed to fetch active routes and stages', error);
            res.status(500).send('Error fetching active routes and stages');
        }
    }


    async fetchOrganisations(req, res) {
        try {
            // Fetch all Super Cap Accounts
            const superCapAccounts = await req.prisma.agency.findMany({
                where: {
                    agencyType: 'SUPERCAPACCOUNT',
                    status: true,
                },
                select: {
                    id: true,
                    name: true,
                    agencyType: true
                }
            });

            // Fetch Cap Accounts for each Super Cap Account in parallel
            const formattedOrganisations = await Promise.all(
                superCapAccounts.map(async (superCap) => {
                    const capAccounts = await req.prisma.agency.findMany({
                        where: {
                            parentAgencyId: superCap.id,
                            // users: {
                            //     some: {
                            //         roles: 'CAPAPROVER'
                            //     }
                            // }
                        },
                        select: {
                            id: true,
                            name: true,
                            agencyType: true,
                            parentAgencyId: true,
                            status: true,
                            users: true
                        }
                    });
                    console.log("capAccounts:", capAccounts)


                    return {
                        id: superCap.id,
                        name: superCap.name,
                        account_type: superCap.agencyType.toLowerCase(),
                        capAccounts: capAccounts.map(capAccount => ({
                            capAccountId: capAccount.id,
                            capAccountName: capAccount.name,
                            capAccountType: capAccount.agencyType.toLowerCase()
                        }))
                    };
                })
            );

            return { formattedOrganisations };
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Failed to fetch organisations', error);
            res.status(500).send('Error fetching organisations');
        }
    }

    // async fetchMyBookings(req, res) {
    //     try {
    //         const passenger_id = req.user.id;

    //         // Fetch all bookings for the passenger with required relations
    //         const bookings = await req.prisma.bookings.findMany({
    //             where: {
    //                 userId: passenger_id,
    //             }, 
    //             orderBy: { trip_date: 'desc' },
    //             take: 1000,
    //             include: {
    //                 route: {
    //                     include: {
    //                         default_vehicle: true,
    //                     },
    //                 },
    //                 user:{
    //                     select:{
    //                         username:true,
    //                         roles:true
    //                     }
    //                 },
    //                 stage: true,
    //                 trip_connections: {
    //                     select: {
    //                         trip: {
    //                             select: {
    //                                 trip_code: true,
    //                                 trip_status: true,
    //                                 trip_leg: true,
    //                                 created_at: true,
    //                                 trip_date: true,
    //                                 dispatch: true,
    //                             },
    //                         },
    //                     },
    //                 },
    //             },
    //         });



    //         // Get today's date at 00:00:00
    //         const today = new Date();
    //         today.setHours(0, 0, 0, 0);

    //         // Map the bookings to the desired structure
    //         const formattedBookings = bookings.map((booking) => ({
    //             id: booking.id,
    //             booking_date: booking.created_at,
    //             booking_code: booking.code,
    //             trip_code: booking.trip_code || null,
    //             booking_session: capitalizeFirstLetter(booking.session),
    //             trip_date: booking.trip_date,
    //             trips: booking.trip_connections,
    //             completion_Status: booking.updated_at || booking.created_at,
    //             status: booking.status?.toLowerCase() || 'unknown',
    //             route: {
    //                 code: booking.route?.route_code,
    //                 start_point: booking.session === "morning" ? capitalizeFirstLetter(booking.stage?.name) : booking.session == "evening" ? capitalizeFirstLetter(booking.route?.start_point) : capitalizeFirstLetter(booking.route?.start_point),
    //                 end_point: booking.session == "morning" ? capitalizeFirstLetter(booking.route.start_point) : booking.session == "evening" ? capitalizeFirstLetter(booking.stage?.name) : capitalizeFirstLetter(booking.route?.start_point),
    //                 stage: booking.stage?.name,
    //                 start_coordinates: booking.route?.start_point_coordinates,
    //                 end_coordinates: booking.route?.end_point_coordinates,
    //                 estimated_length: booking.route?.estimate_length,
    //             },
    //             stage: booking.stage?.id ? {
    //                 id: booking.stage?.id,
    //                 name: booking.stage?.name,
    //                 coordinates: booking.stage?.coordinates,
    //             } : null ,
    //             userDetails:{
    //                 name: booking.user.username,
    //                 role: booking.user.roles,
    //             },
    //             vehicle: {
    //                 make: booking.route?.default_vehicle?.make || 'Unknown',
    //                 registration: booking.route?.default_vehicle?.registration || 'Unknown',
    //                 model: booking.route?.default_vehicle?.model || 'Unknown',
    //                 capacity: booking.route?.default_vehicle?.capacity || 0,
    //             },
    //         }));

    //         // Categorize bookings
    //         const todayBookings = formattedBookings.filter(
    //             (booking) =>
    //                 booking.trip_date &&
    //                 new Date(booking.trip_date).setHours(0, 0, 0, 0) === today.getTime() &&
    //                 !["COMPLETED", "CANCELLED"].includes(booking.status)
    //         );

    //         const upcomingBookings = formattedBookings.filter(
    //             (booking) =>
    //                 booking.trip_date &&
    //                 new Date(booking.trip_date).setHours(0, 0, 0, 0) > today.getTime() &&
    //                 !["COMPLETED", "CANCELLED"].includes(booking.status)
    //         );

    //         // const pastBookings = formattedBookings.filter(
    //         //     (booking) =>
    //         //         !todayBookings.includes(booking) &&
    //         //         !upcomingBookings.includes(booking)
    //         // );
    //         // const todayBookings = formattedBookings.filter(
    //         //     (booking) => booking.trip_date && new Date(booking.trip_date).setHours(0, 0, 0, 0) === today.getTime()
    //         // );

    //         // const upcomingBookings = formattedBookings.filter(
    //         //     (booking) => 
    //         //         booking.trip_date && 
    //         //         new Date(booking.trip_date).setHours(0, 0, 0, 0) > today.getTime() &&
    //         //         ["NEW", "RESERVED","CONFIRMED","ONBOARD"].includes(booking.status)
    //         // );

    //         const pastBookings = formattedBookings.filter(
    //             (booking) => 
    //                 booking.trip_date && 
    //                 new Date(booking.trip_date).setHours(0, 0, 0, 0) < new Date(today).setHours(0, 0, 0, 0)
    //         );
    //         // Return the categorized bookings
    //         return res.status(200).send({
    //             todayBookings,
    //             upcomingBookings,
    //             pastBookings,
    //         });
    //     } catch (error) {
    //         SentryErrorLogging(error);
    //         console.error('Failed to fetch passenger bookings', error);
    //         res.status(500).send({ details: 'Error fetching passenger bookings.' });
    //     }
    // }

    async fetchMyBookings(req, res) {
        try {
            const passenger_id = req.user.id;

            // Fetch all bookings for the passenger with required relations
            const bookings = await req.prisma.bookings.findMany({
                where: {
                    userId: passenger_id,
                },
                orderBy: { trip_date: 'asc' },
                take: 1000,
                include: {
                    route: {
                        include: { default_vehicle: true },
                    },
                    user: {
                        select: { username: true, roles: true },
                    },
                    stage: true,
                    dispatch: true,
                },
            });

            // Get today's date at 00:00:00
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            function isSameDay(date1, date2) {
                return date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate();
            }

            // Map the bookings to the desired structure
            const formattedBookings = bookings.map((booking) => ({
                id: booking.id,
                booking_date: booking.created_at,
                dispatch_id: booking.dispatch_id || null,
                booking_code: booking.code,
                trips: [],
                trip_code: booking.trip_code || null,
                booking_session: capitalizeFirstLetter(booking.session || ""),
                trip_date: booking.trip_date,
                completion_Status: booking.updated_at || booking.created_at,
                status: booking.status?.toLowerCase() || 'unknown',
                route: {
                    code: booking.route?.route_code,
                    start_point: booking.session === "morning"
                        ? capitalizeFirstLetter(booking.stage?.name)
                        : capitalizeFirstLetter(booking.route?.start_point),
                    end_point: booking.session === "morning"
                        ? capitalizeFirstLetter(booking.route?.start_point)
                        : capitalizeFirstLetter(booking.stage?.name),
                    stage: booking.stage?.name,
                    start_coordinates: booking.route?.start_point_coordinates,
                    end_coordinates: booking.route?.end_point_coordinates,
                    estimated_length: booking.route?.estimate_length,
                },
                stage: booking.stage?.id ? {
                    id: booking.stage?.id,
                    name: booking.stage?.name,
                    coordinates: booking.stage?.coordinates,
                } : null,
                userDetails: {
                    name: booking.user.username,
                    role: booking.user.roles,
                },
                vehicle: {
                    make: booking.dispatch?.vehicle?.make || 'Unknown',
                    registration: booking.dispatch?.vehicle?.registration || 'Unknown',
                    model: booking.dispatch?.vehicle?.model || 'Unknown',
                    capacity: booking.dispatch?.vehicle?.capacity || 0,
                },
            }));

            const pastBookings = formattedBookings.filter(
                (booking) =>
                    booking.trip_date &&
                    (new Date(booking.trip_date) < today ||
                        ["completed", "cancelled"].includes(booking.status))
            );

            const todayBookings = formattedBookings.filter(
                (booking) => {
                    const tripDate = new Date(booking.trip_date);
                    return (
                        booking.trip_date &&
                        isSameDay(tripDate, today) &&
                        !["completed", "cancelled"].includes(booking.status)
                    );
                }
            );

            const upcomingBookings = formattedBookings.filter(
                (booking) => {
                    const tripDate = new Date(booking.trip_date);
                    return (
                        booking.trip_date &&
                        tripDate > today &&
                        !isSameDay(tripDate, today) &&
                        !["completed", "cancelled"].includes(booking.status)
                    );
                }
            );


            // Return the categorized bookings
            return res.status(200).send({
                todayBookings,
                upcomingBookings,
                pastBookings,
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Failed to fetch passenger bookings', error);
            res.status(500).send({ details: 'Error fetching passenger bookings.' });
        }
    }




    async fetchCreateBookingsResource(req, res) {
        try {
            const clients = await req.prisma.Agency.findMany({
                where: {
                    users: {
                        some: {},
                    },
                },
                include: {
                    users: {
                        select: {
                            id: true,
                            username: true,
                        }
                    }
                }
            });

            const routes = await req.prisma.Route.findMany({
                where: {
                    stages: {
                        some: {},
                    },
                },
                include: {
                    stages: {
                        select: {
                            id: true,
                            name: true,
                            coordinates: true
                        }
                    }
                }
            });

            return { clients, routes }
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Failed to fetch CAP organisations', error);
            res.status(500).send('Error fetching CAP organisations');
        }
    }

    async placePassengerBooking(req, res) {
        try {
            const { route_id, stage_id, user_id, trip_date } = req.body;

            if (!trip_date || !route_id || !stage_id || !user_id) {
                return res.status(400).send({ details: 'Check your payload and try again.' });
            }

            const tripDateObj = new Date(trip_date);

            // Call the shared booking function
            let create_booking = await createBooking({
                prisma: req.prisma,
                userId: user_id,
                routeId: route_id,
                stageId: stage_id,
                tripDates: [tripDateObj],
                // routeType: route.route_type, // Assuming route_type is included in route lookup in the function
            });

            if (create_booking.success) {
                return res.status(201).send({ details: 'Booking created successfully.' });
            }

            return res.status(200).send({ details: create_booking.message });

        } catch (error) {
            console.error(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

}

module.exports = { BookingsHandler };
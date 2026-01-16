const { editRouteSchema } = require('../../schema/trips/index');
const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const { TokenService } = require('../../../utils/tokenAuthentication');
const { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths } = require('date-fns');
const { queueMail, queueFirebaseNotifications } = require('../../../utils/Queues');
const { sendNotification } = require("../../../utils/sendNotifications");
const {  tripConfirmationMailAlert } = require('../../../mails/dispatchManagement');
const timeZone = 'Africa/Nairobi';
const { createOrAssignTrips } = require('../../../cronjobs/processNewItems');
const { tr } = require('date-fns/locale');

function isEmpty(obj) {
    return obj == null || (typeof obj === 'object' && Object.keys(obj).length === 0);
}

const generateRandomString = (length) => {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

const capitalizeFirstLetter = (word) => {
    if (!word) return ''; // Handle empty strings
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  };

class TripHandler {  

    async readTrips(req, res) {
        try {
            // Log the incoming query params for debugging
            const { clientId, session, routeId, startDate, endDate, routeType } = req.query;
            console.log('[readTrips] Incoming query:', JSON.stringify(req.query, null, 2));

            // Build where clause
            const where = {};
            const routeFilter = {};

            if (clientId) routeFilter.agency_id = clientId;
            if (routeType) routeFilter.route_type = routeType;
            if (Object.keys(routeFilter).length > 0) where.route = routeFilter;
            if (routeId) where.route_id = routeId;
            if (session) {
                where.trip_leg = session.toUpperCase();
            }
         

            // Handle date filtering
            if (startDate && endDate) {
                console.log(`[readTrips] Applying date filter: startDate=${startDate}, endDate=${endDate}`);
                // If date range is provided, use it
                where.trip_date = {
                    gte: new Date(startDate),
                    lte: new Date(endDate)
                };
            } else if (!clientId && !routeId && !routeType) {
                console.log('[readTrips] No filters provided, defaulting to current month');
                // If no filters are provided, default to current month
                const now = new Date();
                where.trip_date = {
                    gte: startOfDay(now),
                    lte: endOfDay(now)
                };
            }

           

            if (Object.keys(routeFilter).length > 0) {
                where.route = routeFilter;
            }
            console.log('[readTrips] Final where clause:', JSON.stringify(where, null, 2));

            const trips = await req.prisma.trip.findMany({
                where: {
                    ...where,
                    route: {
                        ...(where.route || {}),
                        id: { not: undefined }
                    }
                },
                take:5000,
                orderBy: { trip_date: 'desc' },
                include: {
                    route: {
                        include: {
                            client: true
                        }
                    },
                    dispatch: {
                        include:{
                            bookings: true
                        }
                    }
                },
            });

            console.log(`[readTrips] Found ${trips.length} trips`);

            // Calculate trip statistics
            const tripStats = {
                totalTrips: trips.length,
                completedTrips: trips.filter(trip => trip.trip_status === 'COMPLETED').length,
                pendingTrips: trips.filter(trip => trip.trip_status === 'PENDING').length,
                totalRevenue: trips.reduce((acc, trip) => {
                    // Sum up total_trip_cost from all completed dispatches in this trip
                    const tripRevenue = trip.dispatch.reduce((dispatchAcc, dispatch) => {
                        // Only count revenue from completed dispatches
                        if (dispatch.status === 'COMPLETED') {
                            return dispatchAcc + (dispatch.total_trip_cost || 0);
                        }
                        return dispatchAcc;
                    }, 0);
                    return acc + tripRevenue;
                }, 0),
                routeBreakdown: Object.values(trips.reduce((acc, trip) => {
                    const routeCode = trip.route?.route_code || 'Unknown';
                    if (!acc[routeCode]) {
                        acc[routeCode] = {
                            route_code: routeCode,
                            completed: 0,
                            pending: 0,
                            total: 0,
                            revenue: 0
                        };
                    }
                    acc[routeCode].total++;
                    if (trip.trip_status === 'COMPLETED') acc[routeCode].completed++;
                    if (trip.trip_status === 'PENDING') acc[routeCode].pending++;
                    const tripRevenue = trip.dispatch.reduce((dispatchAcc, d) => dispatchAcc + (d.total_trip_cost || 0), 0);
                    acc[routeCode].revenue += tripRevenue;
                    return acc;
                }, {}))
            };
            const result = trips.map((trip) => {
                // Tally all bookings across all dispatch records for this trip
                const totalBookings = trip.dispatch.reduce((sum, dispatch) => {
                    // If dispatch.bookings exists and is an array, count its length
                    if (Array.isArray(dispatch.bookings)) {
                        return sum + dispatch.bookings.length;
                    }
                    return sum;
                }, 0);
            
                return {
                    id: trip.id,
                    code: trip.trip_code,
                    trip_date: trip.trip_date.toISOString().split('T')[0],
                    raw_trip_date: trip.trip_date,
                    session: trip.trip_leg.toLowerCase(),
                    route_code: trip.route?.route_code || 'N/A',
                    route_type: trip.route?.route_type || 'N/A',
                    client: trip.route?.client?.name || 'N/A',
                    trip_status: trip.trip_status,
                    tripBookings: totalBookings, // <-- updated tally
                    trip_dispatch_count: trip.dispatch.length || 0,
                }
            });          
            const normalizeDate = (date) => {
                const newDate = new Date(date);
                newDate.setUTCHours(0, 0, 0, 0);
                return newDate;
            };
            
            const normalizedStartToday = normalizeDate(startOfDay(new Date()));
            const normalizedEndToday = normalizeDate(endOfDay(new Date()));
            const normalizedStartWeek = normalizeDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
            const normalizedEndWeek = normalizeDate(endOfWeek(new Date(), { weekStartsOn: 1 }));
            const normalizedStartMonth = normalizeDate(startOfMonth(new Date()));
            const normalizedEndMonth = normalizeDate(endOfMonth(new Date()));
            
            
            const tripsToday = result.filter(trip => {
                const tripDate = normalizeDate(trip.raw_trip_date);
                return tripDate >= normalizedStartToday && tripDate <= normalizedEndToday;
            });
            
            const tripsThisWeek = result.filter(trip => {
                const tripDate = normalizeDate(trip.raw_trip_date);
                return tripDate >= normalizedStartWeek && tripDate <= normalizedEndWeek;
            });
            
            const tripsThisMonth = result.filter(trip => {
                const tripDate = normalizeDate(trip.raw_trip_date);
                return tripDate >= normalizedStartMonth && tripDate <= normalizedEndMonth;
            });

    
            const timeBasedStats = {
                totalTripsToday: tripsToday.length,
                totalTripsThisWeek: tripsThisWeek.length,
                totalTripsThisMonth: tripsThisMonth.length,
            };

    
            res.status(200).send({
                data: result,
                statistics: {
                    ...timeBasedStats,
                    ...tripStats
                }
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    

    async tripDispatch(req, res){
        try{
            
        }catch(error){
            SentryErrorLogging(error);
            console.log("error: ", error)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readTrip(req, res) {
        try {
            const { id } = req.params;
            
            const tripDetails = await req.prisma.Trip.findUnique({
                where: { id: id },
                include: {
                    bookings: {
                        include: { 
                            booking: {
                                include: {
                                    user: {
                                        select: {
                                            username: true,
                                            email: true,
                                            mobileNumber: true,
                                        },
                                    },
                                    stage: {
                                        select: {
                                            name: true,
                                            coordinates: true,
                                            distance_from_source: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                    route: {
                        include: {
                            client: true,
                        },
                    },
                    dispatch: {
                        include: { 
                            driver: {
                                select: {
                                    username: true,
                                    email: true,
                                },
                            },
                            vehicle: true,
                        },
                    },
                },
            });
    
            if (!tripDetails) {
                return res.status(404).send({ details: "Trip not found" });
            }
    
            // Calculate the total trip cost by summing up `total_trip_cost` for all dispatch records
            const totalTripCost = tripDetails.dispatch.reduce((total, dispatch) => {
                return total + (dispatch.total_trip_cost || 0);
            }, 0);
    
            // Create a list of all booked stages
            const bookedStages = tripDetails.bookings.map(booking => booking.booking?.stage?.name);
    
            // Send trip details along with the list of booked stages and total trip cost
            res.status(200).send({
                ...tripDetails,
                capacity: tripDetails.bookings?.length || 0,
                bookedStages, 
                totalTripCost, // Include the total trip cost in the response
            });
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error fetching trip details: ", error);
            res.status(500).send({ details: "Service currently unavailable" });
        }
    }
    
    

    async updateTrip(req, res) {
        try {
            const { id } = req.params;
            const { recurrence, trip_status, start_date } = req.body;
            const fetchAgency = await req.prisma.agency.findUnique({
                where: { id: id },
            });            
            if(fetchAgency){
                await req.prisma.agency.update({
                    where: { id },
                    data: { recurrence, trip_status, start_date }
                });    
                res.status(200).send({ details: 'Trip updated successfully' });
            }else{
                SentryErrorLogging(fetchAgency);
                console.log(fetchAgency);
                res.status(404).send({ details: 'Trip not found.'});
            }
        } catch (error) {
            SentryErrorLogging(error);
            console.log(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readTripBookings(req, res) {
        try {
            const { id } = req.params;
    
            let userWhereClause = {
                id
            };
    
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
                    },dispatch: {
                        include:{
                            bookings: {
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
                                    stage: true
                                }
                            }
                        }
                    }
                }
            });

    
            const bookings = trips.flatMap(trip =>
                trip.dispatch.flatMap(dispatch =>
                    (dispatch.bookings || []).map(booking => ({
                        trip_code: booking.trip_code,
                        booking_code: booking.code,
                        id: booking.id,
                        capacity: trip.dispatch
                            .reduce((sum, d) => sum + (d.booking ? d.booking.length : 0), 0),
                        cost: booking.cost !== undefined && booking.cost !== null ? parseFloat(booking.cost.toFixed(2)) : null,
                        distance_travelled: booking.distance_travelled,
                        account: booking.user?.agency?.name,
                        trip_date: trip.trip_date,
                        booking_date: booking.created_at,
                        trip_leg: trip.trip_leg?.toLowerCase(),
                        trip_id: trip.id,
                        bookingId: booking.id,
                        status: booking.status,
                        completionStatus: booking.completion_Status,
                        passengerName: booking.user?.username,
                        passengerEmail: booking.user?.email,
                        passengerMobileNumber: booking.user?.mobileNumber,
                        organisationId: booking.user?.agency?.id,
                        organisationName: booking.user?.agency?.name,
                        routeStartPoint: trip.route?.start_point,
                        routeEndPoint: trip.route?.end_point,
                        dispatch_code: dispatch.dispatch_code,
                        dispatch_id: dispatch.id,
                        stage: booking.stage?.name || "Unknown"
                    }))
                )
            );
    
            return { bookings };
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async readTripRouteDetails(req, res) {
        try {
            const { id } = req.params;
    
            let userWhereClause = {
                id
            };
    
            const routeDetails = await req.prisma.trip.findMany({
                where: userWhereClause,
                include: {
                    route: {
                        select: {
                            id: true,
                            start_point_coordinates: true,
                            start_point: true,
                            end_point: true,
                            route_code: true,
                            end_point_coordinates: true,
                            estimate_length: true,
                            stages: {
                                select: {
                                    name: true,
                                    coordinates: true
                                }
                            }
                        }
                    },
                    bookings: {
                        select: {
                            booking:{
                                include:{
                                    stage: true
                                }
                            }
                        }
                    }
                }
            });
    
            if (routeDetails.length === 0) {
                return res.status(404).send({ details: 'Route not found' });
            }
    
            const route = routeDetails[0].route;
            const bookedStages = new Set();
            const uniqueBookedStages = [];
            
            routeDetails[0].bookings.forEach(booking => {
                if (booking?.stage) {
                    const { name } = booking.stage;
                    const stageKey = `${name}`;
                    if (!bookedStages.has(stageKey)) {
                        bookedStages.add(stageKey);
                        uniqueBookedStages.push({ name });
                    }
                }
            });
            
    
            res.status(200).send({
                routeDetails: route,
                bookedStages: uniqueBookedStages 
            });
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    

    async readTripHistory(req, res) {
        try {
            const { agencyId } = req.body;
    
            const trips = await req.prisma.trip.findMany({
                where: {
                    bookings: {
                        some: {
                            user: {
                                agencyId: agencyId,
                                roles: 'PASSENGER'
                            }
                        }
                    }
                },
                include: {
                    bookings: true
                }
            });
    
            // Extract required trip details
            const tripDetails = trips.map(trip => ({
                tripId: trip.id,
                tripDuration: trip.end_time ? (new Date(trip.end_time) - new Date(trip.start_time)) : null,
                tripDistance: trip.distance,
                startDateTime: trip.start_time,
                passengerCount: trip.bookings.length,
                bookingstatus: trip.bookings.map(reservation => reservation.status),
                invoiceStatus: trip.invoice_status,
                tripCategory: trip.trip_category,
                completionStatus: trip.completion_status
            }));
    
            res.status(200).send(tripDetails);
        } catch (error) {
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchDispatchRecords(req, res) {
        try {
            const { id } = req.params;
    
            if (!id) {
                return res.status(400).send({ details: 'Trip ID is required' });
            }
    
            // Get dispatches with their trip connections
            const dispatches = await req.prisma.dispatch.findMany({
                where: { trip_id: id },
                orderBy: { created_at: 'desc' },
                select: {
                    id: true,
                    dispatch_code: true,
                    starting_millage: true,
                    ending_millage: true,
                    status: true,
                    trip:{
                        select:{
                            trip_leg:true,
                            route:{
                                include:{
                                    default_vehicle:true
                                }
                            }
                        }
                    },
                    vehicle:true,
                    bookings: true,
                    driver: {
                        select: {
                            username: true,
                            email: true,
                        },
                    },
                    // Include trip connections count
                    _count: {
                        select: {
                            trip_connection: true
                        }
                    }
                },
            });



            const dispatchRecords = dispatches.map((dispatch) => {
                const vehicleCapacity = dispatch.vehicle?.capacity || 'N/A';
                const totalDistance = dispatch.starting_millage && dispatch.ending_millage
                    ? (parseFloat(dispatch.ending_millage) - parseFloat(dispatch.starting_millage)) / 1000
                    : 'N/A';


                return {
                    id: dispatch.id,
                    dispatchCode: dispatch.dispatch_code,
                    status: dispatch.status,
                    session:dispatch.trip.trip_leg,
                    trip_id: id,
                    vehicleRegistration: dispatch.vehicle?.registration     || 'Unknown',
                    vehicleCapacity,
                    driverName: dispatch.driver?.username || 'Unassigned',
                    driverEmail: dispatch.driver?.email || 'No Email',
                    bookingsCount: dispatch.bookings.length || 0,
                    routeCode: dispatch.trip?.route?.route_code || 'N/A',
                    routeFrom: dispatch.trip?.route?.start_point || 'N/A',
                    routeTo: dispatch.trip?.route?.end_point  || 'N/A',
                    distance: totalDistance,
                };
            });

            res.status(200).send(dispatchRecords);
        } catch (error) {
            SentryErrorLogging(error);
            console.log("Error here::", error)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }


    async fetchAllDispatchRecords(req, res) {
        try {
            const status = req.query.status;
            const {
                trip_status,
                trip_date_from,
                trip_date_to,
                route_type,
                session
            } = req.body;
            
            const where = {};

            // Filter by dispatch status if provided
            if (trip_status) {
                where.status = trip_status.toString().toUpperCase();
            }

            // Filter by trip date range if provided
         // Filter by trip date range if provided
        if (trip_date_from && trip_date_to) {
            where.trip = {
                ...where.trip,
                trip_date: {
                    gte: new Date(trip_date_from),
                    lte: new Date(trip_date_to)
                }
            };
        } else if (!trip_date_from && !trip_date_to) {
            // Fallback to today's date
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const endOfToday = new Date(today);
            endOfToday.setHours(23, 59, 59, 999);
            where.trip = {
                ...where.trip,
                trip_date: {
                    gte: today,
                    lte: endOfToday
                }
            };
        }

            // Filter by session (trip_leg) if provided
            if (session) {
                where.trip = {
                    ...where.trip,
                    ...(where.trip || {}),
                    trip_leg: session
                };
            }

            // Filter by route_type if provided
            if (route_type) {
                where.trip = {
                    ...where.trip,
                    ...(where.trip || {}),
                    route: {
                        ...(where.trip?.route || {}),
                        route_type: route_type
                    }
                };
            }

            const dispatches = await req.prisma.dispatch.findMany({
                where,
                orderBy: [
                    { trip: { trip_date: 'desc' } },
                ],
                include: {
                    trip: {
                        include: {
                            route: {
                                include: {
                                    default_vehicle: true
                                }
                            },
                            bookings: true
                        }
                    },
                    vehicle: true,
                    driver: {
                        select: { username: true, email: true }
                    },
                    bookings: {
                        include: {
                            stage: true,
                            user: true
                        }
                    }
                }
            });
    
            // Map dispatch records and calculate stats
            const dispatchRecords = dispatches.map(dispatch => {
                return {
                    id: dispatch.id,
                    dispatchCode: dispatch.dispatch_code,
                    is_confirmed: dispatch.is_confirmed,
                    _confirmed: dispatch.is_accepted ? 'Accepted' : 'Not Accepted',
                    trip_id: dispatch.trip_id,
                    leg: dispatch.trip?.trip_leg,
                    trip_date: dispatch.trip?.trip_date,
                    trip_status: dispatch.status,
                    AssignedVehicleRegistration: dispatch.vehicle?.registration || 'N/A',
                    assignedVehicleCapacity: dispatch?.vehicle?.capacity || 'N/A',
                    driverName: dispatch.driver?.username || '',
                    driverEmail: dispatch.driver?.email || '',
                    bookingsCount: dispatch.bookings?.length || 0,
                    routeCode: dispatch.trip?.route?.route_code,
                    routeFrom: dispatch.trip?.route?.start_point,
                    routeTo: dispatch.trip?.route?.end_point,
                    distance: (dispatch.ending_millage - dispatch.starting_millage),
                    cost_per_km: dispatch.cost_per_km !== undefined && dispatch.cost_per_km !== null
                    ? Number(dispatch.cost_per_km).toFixed(2)
                    : null,
                    total_cost: dispatch.total_trip_cost,
                };
            })
            // .filter(dispatch => dispatch.bookingsCount > 0);
    
            // Calculate capacity stats and allocation lists
            const capacityStats = {
                belowCapacity: 0,
                atCapacity: 0,
                overCapacity: 0,
            };
            const allocation = {
                withVehicleAndDriver: 0,
                vehicleAllocatedNoDriver: 0,
                noVehicleAssigned: 0,
            };
    
            dispatches.forEach(dispatch => {
                const capacity = dispatch.vehicle?.capacity || 0;
                const bookingsCount = dispatch.bookings.length;
    
                // Capacity Stats
                if (bookingsCount < capacity) {
                    capacityStats.belowCapacity++;
                } else if (bookingsCount === capacity) {
                    capacityStats.atCapacity++;
                } else {
                    capacityStats.overCapacity++;
                }
    
                // Allocation Stats
                if (dispatch.vehicle && dispatch.vehicle?.driver_id) {
                    allocation.withVehicleAndDriver++;
                } else if (dispatch.vehicle && !dispatch.vehicle?.driver_id) {
                    allocation.vehicleAllocatedNoDriver++;
                } else {
                    allocation.noVehicleAssigned++;
                }
            });
    
            // Send response with data, capacity stats, and allocation stats
            res.status(200).send({
                data: dispatchRecords,
                stats: [
                    capacityStats,
                    allocation
                ]
            });
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async fetchOtherDispatchRecords(req, res){
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0); 
            const dispatches = await req.prisma.dispatch.findMany({
                where: { 
                    status: { 
                        notIn: ['NEW','ACTIVE','DISPATCHED'] 
                    }
                }, 
                orderBy: { created_at: 'desc' },
                include: {                    
                    trip: { 
                        include: { 
                            route: {
                                include: {
                                    default_vehicle: true
                                }
                            },
                            bookings:true
                        }
                    },
                    vehicle:true,
                    driver: {
                        select: { username: true, email: true }
                    },
                    trip_connection: {
                        include: {
                            booking: {
                                include: {
                                    stage: true,
                                    user: { select: { username: true, email: true }}
                                }
                            }
                        }
                    }
                }
            });

    
            // Map dispatch records and calculate stats
            const dispatchRecords = dispatches.map(dispatch => {
                return {
                id: dispatch.id,
                dispatchCode: dispatch.dispatch_code,
                is_confirmed: dispatch.is_confirmed,
                trip_id: dispatch.trip_id,
                leg: dispatch.trip?.trip_leg,
                trip_date: dispatch.trip?.trip_date,
                trip_status: dispatch.status,
                vehicleRegistration: dispatch.vehicle?.registration ? dispatch.vehicle.registration : dispatch.trip?.route?.default_vehicle?.registration ? dispatch.trip?.route.default_vehicle?.registration : 'N/A',
                vehicleCapacity: dispatch.vehicle?.capacity ? dispatch.vehicle.capacity : dispatch.trip?.route?.default_vehicle?.capacity ? dispatch.trip?.route.default_vehicle?.capacity : 'N/A',
                driverName: dispatch.driver?.username || '',
                driverEmail: dispatch.driver?.email || '',
                bookingsCount: dispatch.trip?.bookings?.length || 0,
                routeCode: dispatch.trip?.route?.route_code,
                routeFrom: dispatch.trip?.route?.start_point,
                routeTo: dispatch.trip?.route?.end_point,
                distance: ((dispatch.ending_millage - dispatch.starting_millage) / 1000),
                cost_per_km: dispatch.cost_per_km,
                total_cost: ((dispatch.ending_millage - dispatch.starting_millage) / 1000) * (dispatch.cost_per_km),
            };
        });
    
            // Calculate capacity stats and allocation lists
            const capacityStats = {
                belowCapacity: 0,
                atCapacity: 0,
                overCapacity: 0,
            };
            const allocation = {
                withVehicleAndDriver: 0,
                vehicleAllocatedNoDriver: 0,
                noVehicleAssigned: 0,
            };
    
            dispatches.forEach(dispatch => {
                const capacity = dispatch.vehicle?.capacity || 0;
                const bookingsCount = dispatch.trip_connection.length;
    
                // Capacity Stats
                if (bookingsCount < capacity) {
                    capacityStats.belowCapacity++;
                } else if (bookingsCount === capacity) {
                    capacityStats.atCapacity++;
                } else {
                    capacityStats.overCapacity++;
                }
    
                // Allocation Stats
                if (dispatch.vehicle && dispatch.vehicle?.driver_id) {
                    allocation.withVehicleAndDriver++;
                } else if (dispatch.vehicle && !dispatch.vehicle?.driver_id) {
                    allocation.vehicleAllocatedNoDriver++;
                } else {
                    allocation.noVehicleAssigned++;
                }
            });
    
            // Send response with data, capacity stats, and allocation stats
            res.status(200).send({ 
                data: dispatchRecords,
                stats: [
                    capacityStats,
                    allocation
                ]
            });
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async updateDispatchDetails(req, res) {
        try {
            const { starting_millage, ending_millage, dispatch_code,trackedDistance, id } = req.body;
    
            console.log("Dispatch  payload: " , req.body);
            // Ensure `id` is provided
            if (!id) {
                return res.status(400).send({ details: 'Dispatch ID is a required field. Ensure you pass it.' });
            }

    
            // Check if the dispatch exists
            const dispatch = await req.prisma.Dispatch.findUnique({
                where: { id },
            });
    
            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }
    
            const updateData = {};          

            if (dispatch_code !== undefined) {
                updateData.dispatch_code = parseInt(dispatch_code);
            }

            if (trackedDistance !== undefined) {
                updateData.trackedDistance = parseFloat(trackedDistance);
                updateData.billing_status = false
            }
            
            updateData.billing_status = false;
    
            // Update only if there is something to update
            if (Object.keys(updateData).length > 0) {

                await req.prisma.Dispatch.update({
                    where: { id },
                    data: updateData,
                });
    
                // Log user action
                await req.prisma.UserLogs.create({
                    data: {
                    user: { connect: { id: req.user.id } },
                        action: `Dispatch: ${id} updated.`,
                    },
                });
    
                res.status(200).send({
                    details: 'Dispatch updated successfully.',
                });
            } else {
                res.status(400).send({
                    details: 'No valid fields provided for update.',
                });
            }
        } catch (error) {
            console.error('Error:', error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }
    

    async fetchUnassignedTripBookings(req, res) {
        try {
            const { id } = req.params;
    
            if (!id) {
                return res.status(400).send({ details: 'Trip ID is required' });
            }
    
            // Fetch all trip bookings for the specified trip ID
            const allTripBookings = await req.prisma.bookings.findMany({
                where: {
                    id
                },
                select: {
                    id: true,
                    user: {
                        select: {
                            username: true,
                            email: true
                        }
                    },
                    trip_date: true
                }
            });
    
            // Fetch only trip bookings already associated with a dispatch
            const assignedTripBookingIds = await req.prisma.bookings.findMany({
                where: {
                    trip_id: id,
                },
                select: {
                    id: true
                }
            }).then(bookings => bookings.map(b => b.id));
    
            // Filter out assigned trip bookings from the full list
            const unassignedTripBookings = allTripBookings.filter(tripBooking =>
                !assignedTripBookingIds.includes(tripBooking.id)
            );
    
            res.status(200).send(unassignedTripBookings.map(tripBooking => ({
                bookingId: tripBooking.id,
                passengerName: tripBooking.user.username,
                passengerEmail: tripBooking.user.email,
                tripDate: tripBooking.trip_date
            })));
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async fetchAllUnassignedTripBookings(req, res) {
        try {    
            const bookings = await req.prisma.tripBookings.findMany({               
                select: {
                    id: true,
                    bookings: {
                        select: {
                            user: {
                                select: {
                                    username: true,
                                    email: true
                                }
                            },
                            trip_date: true
                        }
                    }
                }
            });
    
            // Fetch only trip bookings already associated with a dispatch
            const assignedTripBookingIds = await req.prisma.tripBookings.findMany({
                where: {
                    NOT: {
                        dispatchId: null // This ensures we get only bookings with a dispatch assigned
                    }
                },
                select: {
                    id: true
                }
            }).then(bookings => bookings.map(b => b.id));
    
            // Filter out assigned trip bookings from the full list
            const unassignedTripBookings = bookings.filter(tripBooking =>
                !assignedTripBookingIds.includes(tripBooking.id)
            );
    
            res.status(200).send(unassignedTripBookings.map(tripBooking => ({
                bookingId: tripBooking.id,
                passengerName: tripBooking.bookings.user.username,
                passengerEmail: tripBooking.bookings.user.email,
                tripDate: tripBooking.bookings.trip_date
            })));
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    

    async fetchTripBreakdownById(req, res) {
        try {
            const { tripId } = req.params;
    
            // Fetch the trip details by ID
            const trip = await req.prisma.trip.findUnique({
                where: { id: tripId },
                include: {
                    route: true,
                    driverAssignments: {
                        include: {
                            driver: {
                                select: {
                                    username: true,
                                    email: true
                                }
                            },
                            vehicle: {
                                select: {
                                    registration: true,
                                    fleet_number: true
                                }
                            }
                        }
                    },
                    tripBookings: {
                        include: {
                            bookings: {
                                include: {
                                    user: {
                                        select: {
                                            username: true,
                                            email: true
                                        }
                                    }
                                }
                            },
                            dispatch: {
                                select: {
                                    starting_millage: true,
                                    ending_millage: true
                                }
                            }
                        }
                    }
                }
            });
    
            if (!trip) {
                return res.status(404).send({ message: "Trip not found" });
            }
    
            const totalMileage = trip.tripBookings.reduce((total, tripBooking) => {
                if (tripBooking.dispatch) {
                    const { starting_millage, ending_millage } = tripBooking.dispatch;
                    return total + (parseFloat(ending_millage) - parseFloat(starting_millage));
                }
                return total;
            }, 0);
    
            const bookingBreakdown = {
                total: trip.tripBookings.length,
                completed: 0,
                cancelled: 0,
                no_show: 0,
                new: 0,
                reserved: 0
            };
    
            trip.tripBookings.forEach(tripBooking => {
                switch (tripBooking.bookings.status) {
                    case "COMPLETED":
                        bookingBreakdown.completed++;
                        break;
                    case "CANCELLED":
                        bookingBreakdown.cancelled++;
                        break;
                    case "NO_SHOW":
                        bookingBreakdown.no_show++;
                        break;
                    case "NEW":
                        bookingBreakdown.new++;
                        break;
                    case "RESERVED":
                        bookingBreakdown.reserved++;
                        break;
                }
            });
    
            // Collect passenger details
            const passengers = trip.tripBookings.map(tripBooking => ({
                username: tripBooking.bookings.user.username,
                email: tripBooking.bookings.user.email,
                status: tripBooking.bookings.status
            }));
    
            // Compile the response data
            const tripBreakdown = {
                tripCode: trip.trip_code,
                route: {
                    startPoint: trip.route.start_point,
                    endPoint: trip.route.end_point,
                    estimate_length: trip.route.estimate_length,
                    billing_length: trip.route.billing_length,
                },
                driver: trip.driverAssignments.length > 0 ? {
                    name: trip.driverAssignments[0].driver.username,
                    email: trip.driverAssignments[0].driver.email,
                    vehicle: trip.driverAssignments[0].vehicle.registration,
                    fleetNumber: trip.driverAssignments[0].vehicle.fleet_number
                } : null,
                mileage: totalMileage,
                bookingBreakdown,
                passengers
            };
    
            res.status(200).send(tripBreakdown);
        } catch (error) {
            console.error("Error fetching trip breakdown:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchUnallocatedVehiclesAndDrivers(req, res) {
        try {
            const unallocatedVehicles = await req.prisma.vehicle.findMany({
                where: {
                    status: 'ACTIVE',
                    trip_dispatch: {
                        none: {
                            OR: [
                                { status: 'DISPATCHED' },
                                { status: 'ACTIVE' }
                            ]
                        }
                    }
                },
                select: {
                    id: true,
                    registration: true,
                    driver_id: true,
                    fleet_number: true
                }
            });
    
            res.status(200).send({
                unallocatedVehicles: unallocatedVehicles.map(vehicle => ({
                    id: vehicle.id,
                    fleet_number: vehicle.fleet_number,
                    registration: vehicle.registration
                }))
            });
        } catch (error) {
            console.log("error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchUnallocatedDrivers(req, res) {
        try {
            const availableDrivers = await req.prisma.user.findMany({
                where: {
                    status: 'ACTIVE',
                    roles: 'DRIVER',
                    // driver_dispatch: {
                    //     none: {
                    //         OR: [
                    //             { status: 'DISPATCHED' },
                    //             { status: 'ACTIVE' }
                    //         ]
                    //     }
                    // }                    
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    mobileNumber: true
                }
            });
    
            const response_object = availableDrivers.map(driver => ({
                id: driver.id,
                username: driver.username,
                email: driver.email,
                mobileNumber: driver.mobileNumber
            }));
    
            res.status(200).send([...response_object]);
        } catch (error) {
            console.log("Error fetching available drivers:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async fetchAvailableDrivers(req, res) {
        try {
            const availableDrivers = await req.prisma.user.findMany({
                where: {
                    status: 'ACTIVE',
                    driver_dispatch: {
                        none: {
                            OR: [
                                { status: 'DISPATCHED' },
                                { status: 'ACTIVE' }
                            ]
                        }
                    }
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    mobileNumber: true
                }
            });

            const response_object = availableDrivers.map(driver => ({
                    id: driver.id,
                    username: driver.username,
                    email: driver.email,
                    mobileNumber: driver.mobileNumber
                }))
            
    
            res.status(200).send([...response_object]);
        } catch (error) {
            console.log("Error fetching available drivers:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    
    
    async createDispatcheRecord(req, res) {
        const { defaultDriverId, defaultVehicleId, tripBookingIds } = req.body;

        if (!defaultDriverId || !defaultVehicleId || !tripBookingIds || tripBookingIds.length === 0) {
            return res.status(400).send({ details: 'Missing required fields or empty trip bookings list' });
        }

        try {
            const dispatchPromises = tripBookingIds.map(async (tripBookingId) => {
                const tripBooking = await req.prisma.tripBookings.findUnique({
                    where: { id: tripBookingId },
                    include: {
                        bookings: true,
                    }
                });

                if (!tripBooking) {
                    console.log(`TripBooking with ID ${tripBookingId} not found. Skipping.`);
                    return null;
                }

                const dispatch = await req.prisma.dispatch.create({
                    data: {
                        tripBookings: { connect: { id: tripBooking.id } },
                        vehicle: { connect: { id: defaultVehicleId } },
                        driver: { connect: { id: defaultDriverId } },
                        created_at: new Date(),
                        updated_at: new Date(),
                    },
                });

                console.log(`Created dispatch for TripBooking ${tripBooking.id} with vehicle ${defaultVehicleId} and driver ${defaultDriverId}`);
                return dispatch;
            });

            const dispatches = await Promise.all(dispatchPromises);

            res.status(200).send({ details: 'Dispatches created successfully', dispatches });
        } catch (error) {
            console.error('Error creating dispatches:', error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async getDispatchDetails(req, res) {
        try {
            const { id } = req.params;
    
            // Validate that dispatchId is provided
            if (!id) {
                return res.status(400).send({ details: 'Dispatch ID is required' });
            }
    
            // Fetch the dispatch details including all related data
            const dispatchDetails = await req.prisma.dispatch.findUnique({
                where: { id: id },
                include: {                   
                    driver: {
                        select: {
                            username: true,
                            email: true,
                            mobileNumber: true,
                        },
                    },
                    vehicle: {
                        select: {
                            fleet_number: true,
                            registration: true,
                        },
                    },
                    trip: {
                        include: {
                            route: {
                                include: {
                                    stages: true,
                                    default_vehicle: true,
                                },
                            },
                        },
                    },
                    bookings:{
                        include: {
                            user: {
                                include: {
                                    agency: true
                                }
                            },
                            stage: true,
                        }
                    },
                    parent_dispatch: true,
                    child_dispatches: true,
                    _count: {
                        select: {
                            trip_connection: true
                        }
                    }
                },
            });

            if (!dispatchDetails) {
                return res.status(404).send({ details: 'Dispatch not found' });
            }

            console.log(`[getDispatchDetails] Found dispatch ${id} with ${dispatchDetails._count.trip_connection} bookings`);
            if (dispatchDetails.parent_dispatch) {
                console.log(`[getDispatchDetails] This is a child dispatch of ${dispatchDetails.parent_dispatch.id}`);
            }
            if (dispatchDetails.child_dispatches.length > 0) {
                console.log(`[getDispatchDetails] This dispatch has ${dispatchDetails.child_dispatches.length} child dispatches`);
            }
    
            // Clean and structure the data
            const cleanedDispatch = {
                dispatch_code: dispatchDetails?.dispatch_code,
                vehicle: dispatchDetails?.vehicle?.registration,
                starting_millage: dispatchDetails?.starting_millage,
                ending_millage: dispatchDetails.ending_millage,
                trackedDistance: dispatchDetails.trackedDistance,
                id: dispatchDetails?.id,
                is_confirmed: dispatchDetails?.is_confirmed ? true : false,
                status: dispatchDetails?.status,
                cost_per_km: dispatchDetails.cost_per_km,
                total_trip_cost: dispatchDetails.total_trip_cost,
                vehicle: dispatchDetails?.vehicle,
                bookings_count: dispatchDetails._count.bookings,
                is_child_dispatch: !!dispatchDetails.parent_dispatch,
                parent_dispatch_id: dispatchDetails.parent_dispatch?.id,
                child_dispatch_ids: dispatchDetails.child_dispatches.map(d => d.id),
                route: {
                    name: dispatchDetails.trip.route.start_point + ' to ' + dispatchDetails.trip.route.end_point,
                    origin: dispatchDetails.trip.route.start_point,
                    code: dispatchDetails.trip.route.route_code,
                    destination: dispatchDetails.trip.route.end_point,
                    stages: dispatchDetails.trip.route.stages.map(stage => ({
                        stageName: stage.name,
                    })),
                    defaultVehicle: dispatchDetails.trip.route.default_vehicle,
                },
                bookings: dispatchDetails.bookings?.map(booking => ({
                    username: booking.user.username,
                    dispatch: dispatchDetails.dispatch_code,
                    id:booking?.id,
                    mobileNumber: booking.user?.mobileNumber,
                    tripDate: booking.trip_date,
                    bookingDate: booking.created_at,
                    stage: booking.stage?.name || "Unknown",
                    status: booking.status,
                    session: booking.session,
                    account: booking.user?.agency?.name || 'n/a'
                })),
            };
    
            res.status(200).send(cleanedDispatch);
        } catch (error) {
            console.error("Error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    
    async getDispatchesForDriver(req, res) {
        try {
            const id = req.user.id;
    
            const dispatches = await req.prisma.dispatch.findMany({
                where: {
                    driver_id: id                    
                },
                orderBy: {
                    created_at: 'desc'
                },
                include: {
                    vehicle: true,
                    trip: true,
                    trip_connection: {
                        include: {
                            booking: {
                                select: {
                                    user: {
                                        include: {
                                            agency: true,
                                        },
                                    },
                                    route: true,
                                    stage: true
                                },
                            },
                        },
                    },
                },
            });
    
            if (!dispatches || dispatches.length === 0) {
                return res.status(404).send({ details: 'No dispatches found for this driver' });
            }
    
            // Format the response data
            const formattedDispatches = dispatches.map((dispatch) => ({
                dispatchCode: dispatch.dispatch_code,
                vehicle: {
                    registration: dispatch.vehicle.registration,
                    fleetNumber: dispatch.vehicle.fleet_number,
                    vehicleDetails: dispatch.vehicle,
                },                
                dispatchBookings: dispatch.trip_connection.map((booking) => ({
                    passengerUsername: booking.booking.user.username,
                    passengerPhoneNumber: booking.booking.user.mobileNumber,
                    routeCode: booking.booking.route.route_code,
                    stage: booking.booking.stage.name,
                    account: booking?.user?.agency?.name,
                    tripDate: booking.booking.trip_date,
                })),
                trip_leg: dispatch.trip.trip_leg,
                trip_id: dispatch.trip.id,
                status: dispatch.status,
                id: dispatch.id,
            }));
    
            res.status(200).send(formattedDispatches);
        } catch (error) {
            console.error("Error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async  actionDispatch(req, res){
        try{
            const driver_id = req.user.id;
            const { action, dispatchId } = req.body;

            const dispatch = await req.prisma.Dispatch.findUnique({
                where: {
                    id: dispatchId
                }
            });

            if(isEmpty(dispatch)){
                res.status(403).send({
                    details: 'Incorrect dispatch id provided'
                })
            }
            false
            if(action === 'accept'){
                await req.prisma.user.update({
                    where: {
                        id: driver_id
                    },
                    data:{
                        driver_activity_status:'OCCUPIED'
                    }
                });

                await req.prisma.Dispatch.update({
                    where: {
                        id: dispatchId
                    },data:{
                        is_accepted:true,
                        status:'DISPATCHED'
                    }
                });

                await req.prisma.Trip.update({
                    where: {
                        id: dispatch.trip_id
                    },data:{
                        trip_status:'ACCEPTED',
                        updated_at: new Date()
                    }
                });

                await req.prisma.bookings.updateMany({
                    where: { 
                        dispatch_id: dispatchId,
                        status:{not:"CANCELLED"}
                    },
                    data: { 
                      status: 'CONFIRMED',
                   }
                  });

                return {
                    details:'Action successful.'
                }
            }

            if(action === 'decline'){
                await req.prisma.user.update({
                    where: {
                        id: driver_id
                    },
                    data:{
                        driver_activity_status:'FREE'
                    }
                });
                return {
                    details:'Action successful.'
                }
            }

        }catch(e){
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async getDriverDispatchHistory(req, res) {
        try {
            const { id } = req.user;
    
            // Query dispatches where the driver is either directly assigned or is the default driver of the route's vehicle
            // Calculate the date one month ago
            const now = new Date();
            const oneMonthAgo = new Date();
            oneMonthAgo.setMonth(now.getMonth() - 1);

            const dispatches = await req.prisma.dispatch.findMany({
                where: {
                    status: {
                        in: ['ACTIVE', 'DISPATCHED', 'COMPLETED'],
                    },
                    created_at: {
                        gte: oneMonthAgo,
                    },
                    OR: [
                        { 
                            driver_id: id                           
                        },{
                            vehicle: {
                                default_driver: {
                                    id: id,
                                    status: 'ACTIVE',
                                },
                            },
                        }
                    ],
                },
                orderBy: {
                    created_at: 'desc',
                },
                include: {
                    vehicle: {
                        include: {
                            default_driver: {
                                select: {
                                    username: true,
                                    email: true,
                                    driver_activity_status: true,
                                },
                            },
                        },
                    },
                    driver: {
                        select: {
                            username: true,
                            mobileNumber: true,
                        },
                    },
                    bookings: {
                        include: {
                            user: {
                                select: {
                                    username: true,
                                    mobileNumber: true,
                                },
                            },
                            stage: true,
                        },
                    },
                    trip: {
                        include: {
                            route: {
                                include: {
                                    default_vehicle: {
                                        include: {
                                            default_driver: {
                                                select: {
                                                    username: true,
                                                    email: true,
                                                    driver_activity_status: true,
                                                },
                                            },
                                        },
                                    },
                                },
                            }
                        },
                    },
                },
            });
    
            if (!dispatches || dispatches.length === 0) {
                return res.status(404).send({ details: 'No dispatches found for this driver' });
            }

    
            // Helper function to get vehicle details from dispatch or route
            const getVehicleDetails = (dispatch) => {
                const vehicle = dispatch.vehicle || dispatch.trip?.route?.default_vehicle;
                return vehicle
                    ? {
                        registration: vehicle.registration,
                        fleetNumber: vehicle.fleet_number,
                        driver: vehicle.default_driver
                            ? {
                                username: vehicle.default_driver.username,
                                email: vehicle.default_driver.email,
                                driver_activity_status: vehicle.default_driver.driver_activity_status,
                            }
                            : null,
                    }
                    : {
                        registration: null,
                        fleetNumber: null,
                        driver: null,
                    };
            };
    
            // Format the response data
            const formattedDispatches = dispatches.map((dispatch) => ({
                dispatchCode: dispatch.dispatch_code,
                trip_date: dispatch.trip?.trip_date,
                trip_leg: dispatch.trip?.trip_leg,
                route: dispatch.trip?.route?.name,
                vehicle: getVehicleDetails(dispatch),
                bookings: dispatch.bookings?.map((booking) => ({
                    passengerUsername: booking?.user?.username,
                    passengerPhoneNumber: booking?.user?.mobileNumber,
                    tripDate: new Date(booking?.trip_date).toDateString(),
                })),
                route_code: dispatch.trip?.route?.route_code,
                from: dispatch.trip?.route?.start_point,
                to: dispatch.trip?.route?.end_point,
                status: dispatch.status,
                id: dispatch.id,
            }));
    
            res.status(200).send(formattedDispatches);
        } catch (error) {
            console.error("Error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    
    
    async getDriverActiveDispatch(req, res) {
        try {
            const id = req.user.id; // Get the logged-in driver's ID
    
            // Query for the active dispatch assigned to the driver
            const activeDispatch = await req.prisma.dispatch.findFirst({
                where: {
                    driver_id: id,
                    status: {
                        in: ['ACTIVE'],
                    },
                    driver: {
                        status: 'ACTIVE',
                        driver_activity_status: 'OCCUPIED',
                    },
                },
                orderBy: {
                    created_at: 'desc',
                },
                include: {
                    vehicle: true,
                    trip: {
                        select: {
                            trip_code: true,
                            route: {
                                select: {
                                    route_code: true,
                                    start_point: true,
                                    end_point: true,
                                },
                            },
                        },
                    },driver:{
                        select:{
                            driver_activity_status: true,
                        }
                    },
                    tripBookings: {
                        select: {
                            bookings: {
                                select: {
                                    user: {
                                        select: {
                                            username: true,
                                            mobileNumber: true,
                                        },
                                    },
                                    route: {
                                        select: {
                                            route_code: true,
                                        },
                                    },
                                    trip_date: true,
                                },
                            },
                            leg: true,
                        },
                    },
                },
            });
    
            if (!activeDispatch) {
                return res.status(404).send({ details: 'No active dispatch found for this driver' });
            }

    
            // Format the response data
            const formattedDispatch = {
                dispatchCode: activeDispatch.dispatch_code,
                vehicle: {
                    registration: activeDispatch.vehicle.registration,
                    fleetNumber: activeDispatch.vehicle.fleet_number,
                    vehicleDetails: activeDispatch.vehicle,
                },
                trip: {
                    tripCode: activeDispatch.trip.trip_code,
                    routeCode: activeDispatch.trip.route.route_code,
                    startPoint: activeDispatch.trip.route.start_point,
                    endPoint: activeDispatch.trip.route.end_point,
                },
                tripBookings: activeDispatch.tripBookings.map((booking) => ({
                    passengerUsername: booking.bookings.user.username,
                    passengerPhoneNumber: booking.bookings.user.mobileNumber,
                    routeCode: booking.bookings.route.route_code,
                    tripDate: booking.bookings.trip_date,
                    tripLeg: booking.leg,
                })),
                status: activeDispatch.status,
                id: activeDispatch.id,
                driver_activity_status: activeDispatch.driver.driver_activity_status
            };

    
            res.status(200).send(formattedDispatch);
        } catch (error) {
            console.error('Error:', error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async getDriverAllocatedDispatch(req, res) {
        try {
            const { id } = req.user; // Logged-in driver's ID
    
            // Query for the active dispatch where the driver is the default driver for the vehicle
            const activeDispatch = await req.prisma.dispatch.findFirst({
                where: {
                    OR: [
                        {
                            vehicle: {
                                default_driver: {
                                    id: id,
                                    status: 'ACTIVE',
                                },
                            },
                        }
                    ],
                  
                    status: {
                        in: ['ACTIVE', 'DISPATCHED'],
                    },
                    is_confirmed: true,
                },
                include: {
                    vehicle: {
                        include: {
                            default_driver: {
                                select: {
                                    username: true,
                                    email: true,
                                    driver_activity_status: true,
                                },
                            },
                        },
                    },
                    trip: {
                        include: {
                            route: {
                                include: {
                                    default_vehicle: {
                                        include: {
                                            default_driver: {
                                                select: {
                                                    username: true,
                                                    email: true,
                                                    driver_activity_status: true,
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            });
    
            if (!activeDispatch) {
                return res.status(404).send({ details: 'No active dispatch found for this driver' });
            }
            // Helper function to get vehicle details
            const getVehicleDetails = (dispatch) => {
                const vehicle = dispatch.vehicle || dispatch.trip?.route?.default_vehicle;
                return vehicle
                    ? {
                        registration: vehicle.registration,
                        fleetNumber: vehicle.fleet_number,
                        driver: vehicle.default_driver
                            ? {
                                username: vehicle.default_driver.username,
                                email: vehicle.default_driver.email,
                                driver_activity_status: vehicle.default_driver.driver_activity_status,
                            }
                            : null,
                        vehicleDetails: {
                            capacity: vehicle.capacity,
                            make:vehicle.make,
                            model:vehicle.model,
                            status:vehicle.status,
                        },
                    }
                    : null;
            };

            const dispatchId = activeDispatch.id;

            // Query only tripConnections for this dispatch
            const dispatchBookings = await req.prisma.bookings.findMany({
                where: { dispatch_id: dispatchId },
                include: {
                    stage: true,
                    user: {
                        select: {
                            username: true,
                            mobileNumber: true,
                        },
                    }
                }
            });

            const filteredBookings = dispatchBookings.filter(
                (b) => b.status !== 'CANCELLED'
            );


            // Group bookings by stages
            const groupedStages = filteredBookings.reduce((stages, conn) => {
                const booking = conn;
                const stage = booking.stage;
                if (!stage) return stages;
                if (!stages[stage.id]) {
                    stages[stage.id] = {
                        stageId: stage.id,
                        stageName: stage.name,
                        distanceFromSource: stage.distance_from_source,
                        bookings: [],
                    };
                }
                stages[stage.id].bookings.push({
                    booking_id: booking.id,
                    booking_trip_code: booking.trip_code,
                    username: booking.user?.username,
                    status: booking.status,
                });
                return stages;
            }, {});

            // Find NO_BOOKING bookings without a stage
            const noStageNoBooking = filteredBookings.filter(
                (b) => !b.stage && b.status === 'NO_BOOKING'
            );

            // Add them under an "Unknown" stage
            if (noStageNoBooking.length > 0) {
                groupedStages['unknown'] = {
                    stageId: null,
                    stageName: 'Unknown',
                    distanceFromSource: null,
                    bookings: noStageNoBooking.map(b => ({
                        booking_id: b.id,
                        booking_trip_code: b.trip_code || "N/A",
                        username: b.user?.username,
                        status: b.status,
                    })),
                };
            }

            console.log(`[getDriverAllocatedDispatch] Found ${Object.keys(groupedStages).length} stages for dispatch ${dispatchId}`);
    
            // Convert stages object to array
            const stagesArray = Object.values(groupedStages);
    
            // Format the response data
            const formattedDispatch = {
                dispatchCode: activeDispatch.dispatch_code,
                is_accepted: activeDispatch.is_accepted,
                is_started: activeDispatch.status === "ACTIVE" ? true : false,
                driver_activity_status: getVehicleDetails(activeDispatch)?.driver?.driver_activity_status,
                vehicle: getVehicleDetails(activeDispatch),
                trip: {
                    tripCode: activeDispatch.trip?.trip_code,
                    routeCode: activeDispatch.trip?.route?.route_code,
                    trip_date: activeDispatch.trip?.trip_date,
                    session: capitalizeFirstLetter(activeDispatch.trip?.trip_leg),
                    startPoint: activeDispatch.trip?.trip_leg.toLowerCase() === "morning" ? activeDispatch.trip.route?.end_point : activeDispatch.trip.route?.start_point,
                    endPoint: activeDispatch.trip?.trip_leg.toLowerCase() === "evening" ? activeDispatch.trip.route?.start_point : activeDispatch.trip.route?.end_point,
                },
                stages: stagesArray,
                status: capitalizeFirstLetter(activeDispatch.status.toLowerCase()),
                id: activeDispatch.id,
            };
            res.status(200).send(formattedDispatch);
        } catch (error) {
            console.error('Error:', error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async updateDispatchStageDetails(req, res) {
        try {
            const { dispatch_id } = req.body;
            if (!dispatch_id) {
                return res.status(400).send({ details: 'Ensure you pass trip dispatch id' });
            }
    
            // Query for the dispatch and include bookings directly associated with it
            const activeDispatch = await req.prisma.dispatch.findFirst({
                where: { id: dispatch_id },
                include: {
                    vehicle: {
                        include: {
                            default_driver: {
                                select: {
                                    username: true,
                                    email: true,
                                    driver_activity_status: true,
                                },
                            },
                        },
                    },
                    trip: {
                        select: {
                            trip_leg: true,
                        },
                    }
                },
            });
    
            if (!activeDispatch) {
                return res.status(400).send({ details: 'Dispatch with id passed not found.' });
            }

            const dispatchBookings = await req.prisma.bookings.findMany({
                where: { dispatch_id: dispatch_id },
                include: {
                    stage: true,
                    user: {
                        select: {
                            username: true,
                            mobileNumber: true,
                        },
                    }
                }
            });

            const filteredBookings = dispatchBookings.filter(
                (b) => b.status !== 'CANCELLED'
            );
    
            // Group bookings by stages
            const groupedStages = filteredBookings.reduce((stages, tc) => {
                let stage = tc.stage;  

                if (!stage || stage.name === "Unknown") {
                    stage = { id: "unknown", name: "Unknown", distance_from_source: 0 };
                }
    
                if (!stages[stage.id]) {
                    stages[stage.id] = {
                        stageId: stage.id,
                        stageName: stage.name,
                        distanceFromSource: stage.distance_from_source,
                        bookings: [],
                    };
                }
    
                stages[stage.id].bookings.push({
                    booking_id: tc.id,
                    username: tc?.user?.username,
                    status: tc?.status,
                    is_boarded: typeof tc.boarded_at === "string",
                    is_alighted: typeof tc.alighted_at === "string"
                });
    
                return stages;
            }, {});
    
            // Convert stages object to array
            const stagesArray = Object.values(groupedStages);
    
            // Calculate booking statistics
            const breakdownStatistics = {
                onboard: filteredBookings.filter(
                    (tc) => tc.status === 'ONBOARD'
                ).length,
                noshows: filteredBookings.filter(
                    (tc) => tc.status === 'NO_SHOWS'
                ).length,
                total: filteredBookings.length,
                no_bookings: filteredBookings.filter(
                    (tc) => tc.status === 'NO_BOOKING'
                ).length,
                new: filteredBookings.filter(
                    (tc) => tc.status === 'NEW'
                ).length
            };
    
            const formattedDispatch = {
                dispatchCode: activeDispatch.dispatch_code,
                session: activeDispatch.trip?.trip_leg,
                stages: stagesArray,
                status: activeDispatch.status,
                id: activeDispatch.id,
                bookingStatistics: breakdownStatistics,
            };

            res.status(200).send(formattedDispatch);
        } catch (error) {
            console.log("Error:", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    
    async updateDispatchStatus(req, res) {
        const { error } = editRouteSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });
    
        try {
            const { dispatchId, action } = req.body; // 'action' can be 'accept' or 'decline'
    
            // Validate if action is either 'accept' or 'decline'
            if (!['accept', 'decline'].includes(action)) {
                return res.status(400).send({ details: 'Invalid action. It must be either "accept" or "decline".' });
            }
    
            // Fetch the dispatch record based on the provided dispatchId
            const dispatch = await req.prisma.Dispatch.findUnique({
                where: { id: dispatchId },
                include: { 
                    vehicle: true
                    }
            });
    
            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }
    
            // Ensure the user performing the action is the assigned driver
            // if (req.user.id !== dispatch.vehicle.driver_id) {
            //     return res.status(403).send({ details: 'Unauthorized action. You are not the assigned driver for this dispatch.' });
            // }
    
            // Determine the new status based on the action
            const newStatus = action === 'accept' ? 'ACTIVE' : 'DECLINED';
    
            // Update the dispatch status
            await req.prisma.Dispatch.update({
                where: { id: dispatchId },
                data: { status: newStatus }
            });
    
            return res.status(200).send({ message: `Dispatch ${action === 'accept' ? 'accepted' : 'declined'} successfully.` });
    
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

   async startDispatch(req, res) {
    try {
        const { dispatchId } = req.body;
        const tokenService = new TokenService();

      

        if (!dispatchId) {
            return res.status(400).send({ details: 'Dispatch ID is required.' });
        }

        const dispatch = await req.prisma.dispatch.findUnique({
            where: { id: dispatchId },
            include: { 
                driver: true, 
                trip: true,
                vehicle:true,
                trip_connection:{
                    include:{
                        booking:{
                            include:{
                                user: {
                                    select: {
                                        username: true,
                                        email: true,
                                    },
                                },
                            }
                        }
                    }
                }
            }
        });

        if (!dispatch) {
            return res.status(404).send({ details: 'Dispatch not found.' });
        }

        // if (req.user.id !== dispatch.driver_id) {
        //     return res.status(403).send({ details: 'Unauthorized action. You are not the assigned driver for this dispatch.' });
        // }

        // Fetch the trip associated with the dispatch

        const trip = await req.prisma.trip.findUnique({
            where: { id: dispatch.trip_id },
            include: { route: true }
        });

        if (!trip) {
            return res.status(404).send({ details: 'Trip not found for this dispatch.' });
        }

        let vehicle_serving;

        if(!isEmpty(dispatch.vehicle)){
            vehicle_serving = dispatch.vehicle.id;
        }else{
            vehicle_serving = trip?.route?.vehicle_id;
        }        

        const tripDispatchCode = generateRandomString(5);
        const securityCode = await tokenService.generateSocketToken(req.user.id, req.user.email, dispatchId + '///' + tripDispatchCode);
        let start_at = new Date();
      
        await req.prisma.dispatch.update({
            where: { id: dispatchId },
            data: {
                status: 'ACTIVE',
                securityCode: securityCode,
                started_at: start_at
            }
        });

        await req.prisma.vehicle.update({
            where: { id: vehicle_serving },
            data: {
                is_engaged: true
            }
        })

        await req.prisma.userLogs.create({ 
            data: { 
                user: {
                    connect:{
                        id: req.user.id
                    }
                },
                action: `Started trip on route ${dispatch.trip?.route?.route_code} on ${new Date().setDate()}` 
            }
        });

        return res.status(200).send({
            details: `Trip dispatch started.`,
            token: securityCode
        });

    } catch (e) {
        console.error("Error:", e);
        SentryErrorLogging(e);
        res.status(500).send({ details: 'Service currently unavailable' });
    }
    }
    
    async endDispatch(req, res) {
        try {
            const { dispatchId, lat, lng, trackedDistance } = req.body;
            if (!dispatchId) {
                return res.status(400).send({ details: 'Dispatch ID is required.' });
            }

            const dispatch = await req.prisma.dispatch.findUnique({
                where: { id: dispatchId },
                include: {
                    driver: true,
                    trip: {
                        select: {
                            trip_leg: true,
                            route_id: true
                        }
                    },
                    bookings: { 
                        select: {
                            status: true
                        }
                    }
                }
            });


            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }

            const endTime = new Date();
            const finalTrackedDistance = parseFloat(trackedDistance || 0);

            
            await req.prisma.dispatch.update({
                where: { id: dispatchId },
                data: {
                    status: 'COMPLETED',
                    ended_at: endTime,
                    trackedDistance: finalTrackedDistance
                }
            });

            if (dispatch.trip?.trip_leg === "INBOUND" && lat && lng) {
                await req.prisma.bookings.updateMany({
                    where: { dispatch_id: dispatchId, status: 'ONBOARD' },
                    data: {
                        alighted_at: `${lat},${lng}`,
                        offBoardDistance: finalTrackedDistance,
                        alight_time: endTime,
                        status: 'COMPLETED'
                    }
                });
                await req.prisma.bookings.updateMany({
                    where: { dispatch_id: dispatchId, status: { notIn: ['ONBOARD', 'NO_SHOW', 'NO_BOOKING'] } },
                    data: {
                        alighted_at: `${lat},${lng}`,
                        offBoardDistance: finalTrackedDistance,
                        alight_time: endTime
                    }
                });
            }

            if (dispatch.trip?.trip_leg === "OUTBOUND" && lat && lng) {
                await req.prisma.bookings.updateMany({
                    where: { dispatch_id: dispatchId, alighted_at: null, status: 'ONBOARD' },
                    data: {
                        alighted_at: `${lat},${lng}`,
                        offBoardDistance: finalTrackedDistance,
                        alight_time: endTime,
                        status: 'COMPLETED'
                    }
                });
                await req.prisma.bookings.updateMany({
                    where: { dispatch_id: dispatchId, alighted_at: null, status: { notIn: ['ONBOARD', 'NO_SHOW', 'NO_BOOKING'] } },
                    data: {
                        alighted_at: `${lat},${lng}`,
                        offBoardDistance: finalTrackedDistance,
                        alight_time: endTime
                    }
                });
            }

            try {
                if (!dispatch.trip?.route_id || !dispatch.vehicle_id) {
                    console.warn(`[WARN] Skipping DriverReport for Dispatch ${dispatchId}. Missing route_id or vehicle_id.`);
                } else {
                    const pass_booked = dispatch.bookings.length;
                    const pass_onboard = dispatch.bookings.filter(b => b.status === 'ONBOARD' || b.status === 'COMPLETED').length;
                    const pass_noshow = dispatch.bookings.filter(b => b.status === 'NO_SHOW').length;

                    await req.prisma.DriverReport.create({
                        data: {
                            route_id: dispatch.trip.route_id,
                            tripStart: dispatch.started_at,
                            tripEnd: endTime,
                            distance:parseInt(finalTrackedDistance), 
                            pass_onboard: pass_onboard,
                            pass_booked: pass_booked,
                            pass_noshow: pass_noshow,
                            vehicle_id: dispatch.vehicle_id,
                            dispatch_id: dispatchId,
                            driver_id: req.user.id,
                        }
                    });
                    console.log(`[LOG] Successfully created DriverReport for Dispatch ${dispatchId}`);
                }
            } catch (reportError) {
                console.error(`[ERROR] Failed to create DriverReport for Dispatch ${dispatchId}:`, reportError);
                SentryErrorLogging(reportError);
            }

            return res.status(200).send({ details: 'Dispatch completed successfully.' });

        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async suspendDispatch(req, res) {
        try {
            const { dispatchId } = req.body;
    
            if (!dispatchId) {
                return res.status(400).send({ details: 'Dispatch ID is required.' });
            }
    
            const dispatch = await req.prisma.dispatch.findUnique({
                where: { id: dispatchId },
                include: { driver: true }
            });
    
            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }
    
            // if (req.user.id !== dispatch.driver_id) {
            //     return res.status(403).send({ details: 'Unauthorized action. You are not the assigned driver for this dispatch.' });
            // }
    
            await req.prisma.dispatch.update({
                where: { id: dispatchId },
                data: { 
                    status: 'CANCELLED'
                }
            });
    
            return { details: 'Dispatch cancelled successfully.' };
    
        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateDispatchLocation(req, res) {
        try {
            const { dispatchId, locations } = req.body;
    
            // Validate if dispatchId is provided
            if (!dispatchId) {
                return res.status(400).send({ details: 'Dispatch ID is required.' });
            }
    
            // Validate if locations array is provided and not empty
            if (!locations || !Array.isArray(locations) || locations.length === 0) {
                return res.status(400).send({ details: 'Locations array is required and cannot be empty.' });
            }
    
            const dispatch = await req.prisma.dispatch.findUnique({
                where: { id: dispatchId },
                include: { driver: true }
            });
    
            if (!dispatch) {
                return res.status(404).send({ details: 'Dispatch not found.' });
            }
    
            // if (req.user.id !== dispatch.driver_id) {
            //     return res.status(403).send({ details: 'Unauthorized action. You are not the assigned driver for this dispatch.' });
            // }
    
            // Insert each location into the TripPathCoordinates table
            const locationInserts = locations.map(location => {
                return req.prisma.TripPathCoordinates.create({
                    data: {
                        dispatch: { connect: { id: dispatchId } },
                        lat: location.lat.toString(),
                        lng: location.lng.toString(),
                        distance_travelled: location.distance_travelled.toString(),
                    }
                });
            });
    
            // Wait for all insertions to complete
            await Promise.all(locationInserts);
    
            return { details: 'Dispatch locations updated successfully.' };
    
        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    
    confirmDispatch = (fastify) => async (req,res) => {
        try {
            console.log('\n[confirmDispatch] ====== START DISPATCH CONFIRMATION ======');
            const dispatches = req.body;
            console.log('[confirmDispatch] Received dispatches:', JSON.stringify(dispatches, null, 2));
                console.log(`[confirmDispatch] Number of dispatches to process: ${dispatches.length}`);
                if (!Array.isArray(dispatches) || dispatches.length === 0) {
                    return res.status(400).send({ details: 'A list of dispatches with dispatch IDs is required.' });
                }
        
                const unconfirmedDispatches = [];
                const brokenDispatches = [];
                const processedEmails = new Set();
                console.log('[confirmDispatch] Initialized tracking arrays and sets');
        
                const updatePromises = dispatches.map(async (dispatch) => {
                    const { id, vehicle_id, brokenDispatch } = dispatch;
        
                    if (!id) {
                        throw new Error(`Each dispatch must include an ID.`);
                    }
        
                    // Update vehicle_id if provided and validate vehicle exists
                    console.log(`\n[confirmDispatch] Processing dispatch ID: ${id}`);
                    if (vehicle_id) {
                        console.log(`[confirmDispatch] Vehicle ID provided: ${vehicle_id}`);
                        console.log(`[confirmDispatch] Validating vehicle_id: ${vehicle_id}`);
                        const vehicle = await req.prisma.vehicle.findUnique({
                            where: { id: vehicle_id },
                            select: { capacity: true }
                        });
        
                        if (!vehicle) {
                            console.error(`[confirmDispatch] ERROR: Vehicle with ID ${vehicle_id} not found`);
                            throw new Error(`Vehicle with ID ${vehicle_id} not found.`);
                        }
        
                        console.log(`[confirmDispatch] Updating dispatch ${id} with vehicle_id ${vehicle_id}`);
                        await req.prisma.dispatch.update({
                            where: { id },
                            data: { vehicle_id }
                        });
                    }
        
                    console.log(`[confirmDispatch] Fetching dispatch details for ID: ${id}`);
                    const existingDispatch = await req.prisma.dispatch.findUnique({
                        where: { id },
                        include: {
                            trip: {
                                include: {
                                    route: {
                                        include: {
                                            default_vehicle: {
                                                include: { default_driver: true }
                                            }
                                        }
                                    }
                                }
                            },
                            bookings: {
                                include: {
                                    user: {
                                        select: {
                                            id: true,
                                            email: true,
                                            username: true,
                                            deviceToken: true
                                        }
                                    },
                                    stage: true
                                },
                                orderBy: {
                                    stage: {
                                        distance_from_source: 'asc'
                                    }
                                }
                            },
                            vehicle: {
                                include: {
                                    default_driver: { select: { id: true, deviceToken: true } }
                                }
                            },
                            driver: { select: { id: true, deviceToken: true } }
                        }
                    });
        
                    if (!existingDispatch) {
                        console.error(`[confirmDispatch] ERROR: Dispatch with ID ${id} not found`);
                        throw new Error(`Dispatch with ID ${id} not found.`);
                    }
        
                    // Validate dispatch status
                    console.log(`[confirmDispatch] Current dispatch status: ${existingDispatch.status}`);
                    if (existingDispatch.status === 'COMPLETED' || existingDispatch.status === 'CANCELLED') {
                        console.error(`[confirmDispatch] ERROR: Invalid status for dispatch ${id}: ${existingDispatch.status}`);
                        throw new Error(`Cannot confirm dispatch ${id} as it is already ${existingDispatch.status}`);
                    }
        
                    const vehicleCapacity = existingDispatch.vehicle?.capacity ||
                        existingDispatch.trip?.route?.default_vehicle?.capacity;
                    const bookingCount = existingDispatch.bookings.length;
                    console.log(`[confirmDispatch] Capacity check - Vehicle: ${vehicleCapacity}, Bookings: ${bookingCount}`);
                    console.log(`[confirmDispatch] Vehicle capacity: ${vehicleCapacity}, Booking count: ${bookingCount}`);
        
                    let bookingsToMove = [];
                    if (brokenDispatch?.bookingsCount) {
                        console.log(`[confirmDispatch] Creating new broken dispatch with ${brokenDispatch.bookingsCount} bookings`);
                        // Create new dispatch for the broken part with validated data
                        console.log(`[confirmDispatch] Creating broken dispatch with vehicle_id: ${brokenDispatch.vehicle_id || existingDispatch.vehicle_id}`);
                        const newDispatch = await req.prisma.dispatch.create({
                            data: {
                                trip_id: existingDispatch.trip_id,
                                trip_date: existingDispatch.trip_date,
                                driver_id: existingDispatch.driver_id,
                                vehicle_id: brokenDispatch.vehicle_id || existingDispatch.vehicle_id,
                                parent_dispatch_id: id,
                                is_confirmed: true,
                                status: 'DISPATCHED',
                                broken_dispatch_config: {
                                    isChild: true,
                                    parentDispatchId: id,
                                    bookingsCount: brokenDispatch.bookingsCount
                                },
                                securityCode: generateRandomString(6),
                                starting_millage: existingDispatch.starting_millage
                            }
                        });
                        console.log(`[confirmDispatch] Created broken dispatch with ID: ${newDispatch.id} and status: ${newDispatch.status}`);
        
                        // Sort all bookings by stage distance
                        const sortedBookings = existingDispatch.bookings.sort((a, b) => {
                            const distanceA = a.stage?.distance_from_source || 0;
                            const distanceB = b.stage?.distance_from_source || 0;
                            return distanceA - distanceB;
                        });
        
                        // Take the closest ones for the new dispatch
                        const bookingsToMoveArr = sortedBookings.slice(0, brokenDispatch.bookingsCount);
                        const bookingsToRemainArr = sortedBookings.slice(brokenDispatch.bookingsCount);
        
                        // Move closest bookings to new dispatch
                        await req.prisma.bookings.updateMany({
                            where: { id: { in: bookingsToMoveArr.map(b => b.id) } },
                            data: { dispatch_id: newDispatch.id }
                        });
        
                        // Ensure remaining bookings point to original dispatch
                        await req.prisma.bookings.updateMany({
                            where: { id: { in: bookingsToRemainArr.map(b => b.id) } },
                            data: { dispatch_id: id }
                        });
        
                        // Update status for new dispatch
                        await req.prisma.dispatch.update({
                            where: { id: newDispatch.id },
                            data: {
                                status: 'DISPATCHED',
                                is_confirmed: true
                            }
                        });
        
                        // Double check the booking counts match
                        const [newDispatchCount, originalDispatchCount] = await Promise.all([
                            req.prisma.bookings.count({ where: { dispatch_id: newDispatch.id } }),
                            req.prisma.bookings.count({ where: { dispatch_id: id } })
                        ]);
                        if (newDispatchCount !== bookingsToMoveArr.length || originalDispatchCount !== bookingsToRemainArr.length) {
                            console.error(`[confirmDispatch] Booking counts don't match expected values!`);
                            throw new Error('Booking count mismatch after confirmation');
                        }
        
                        bookingsToMove = bookingsToMoveArr;
        
                        brokenDispatches.push({
                            originalDispatchId: id,
                            newDispatchId: newDispatch.id,
                            bookingsMoved: bookingsToMove.length,
                            securityCode: newDispatch.securityCode
                        });
                    }
        
                    console.log(`[confirmDispatch] Updating original dispatch status...`);
                    // Update the original dispatch
                    await req.prisma.dispatch.update({
                        where: { id },
                        data: {
                            is_confirmed: true,
                            status: 'DISPATCHED',
                            broken_dispatch_config: brokenDispatch ? {
                                bookingsCount: brokenDispatch.bookingsCount,
                                parentDispatchId: id,
                                stages_affected: brokenDispatch.stages_affected || [],
                                vehicle_id: brokenDispatch.vehicle_id || '',
                                isParent: true,
                                childDispatchId: brokenDispatches[brokenDispatches.length - 1]?.newDispatchId
                            } : { DbNull: true }
                        }
                    });
        
                    // Update trip status to DISPATCHED
                    await req.prisma.trip.update({
                        where: { id: existingDispatch.trip_id },
                        data: { trip_status: 'DISPATCHED' }
                    });
        
                    // Prepare notification data
                    const route = existingDispatch.trip?.route?.route_code || 'N/A';
                    const trip_date = existingDispatch.trip?.trip_date?.toISOString().split('T')[0] || 'N/A';
                    const vehicle = existingDispatch.vehicle || existingDispatch.trip?.route?.default_vehicle;
                    const registration = vehicle?.registration || 'N/A';
                    const model = `${vehicle?.make} ${vehicle?.model}` || 'N/A';
        
                    console.log(`[confirmDispatch] Processing notifications...`);
                    // Send driver notifications immediately
                    const driverToken = existingDispatch.driver?.deviceToken ||
                        existingDispatch.vehicle?.default_driver?.deviceToken;
                    console.log(`[confirmDispatch] Driver token found: ${driverToken ? 'Yes' : 'No'}`);
        
                    if (driverToken) {
                        req.prisma.notification.create({
                            data: {
                                userId: existingDispatch.driver_id,
                                type: 'EMAIL',
                                message: `New dispatch assignment for route ${route} on ${trip_date}`,
                                status: 'SENT'
                            }
                        })
                    }
        
                    // Notify all unique users on this dispatch
                    const uniqueUsers = new Map();
                    existingDispatch.bookings.forEach(booking => {
                        const user = booking.user;
                        const stage = booking.stage?.name;
                        const trip_code = booking.trip_code;
                        if (user?.email && !processedEmails.has(user.email)) {
                            uniqueUsers.set(user.email, { user, trip_code,stage });
                            processedEmails.add(user.email);
                        }
                    });
        
                    const notificationPromises = Array.from(uniqueUsers.values()).map(async ({ user, trip_code,stage }) => {
                        const bookingUserConfirmation = tripConfirmationMailAlert(
                            user.username,
                            route,
                            stage,
                            trip_date,
                            registration,
                            model,
                            trip_code,
                            existingDispatch.trip.trip_leg
                        );
        
                        return Promise.all([
                            queueMail(
                                req.prisma,
                                'Dispatch Confirmation',
                                user.email,
                                bookingUserConfirmation
                            ),
                            driverToken ?  await sendNotification(
                                fastify,
                                driverToken,
                                "Trip Confirmation",
                                `Dispatch assignment for route ${route} on ${trip_date}`,
                                "high"
                            ) : Promise.resolve()
                        ]);
                    });
        
                    await Promise.all(notificationPromises);
                });
        
                await Promise.all(updatePromises);
        
                console.log('\n[confirmDispatch] ====== COMPLETED SUCCESSFULLY ======');
                console.log(`[confirmDispatch] Unconfirmed dispatches: ${unconfirmedDispatches.length}`);
                console.log(`[confirmDispatch] Broken dispatches: ${brokenDispatches.length}`);
                return res.status(201).send({
                    details: 'All eligible dispatches confirmed successfully.',
                    unconfirmedDispatches,
                    brokenDispatches
                });
        } catch (e) {
            console.error('\n[confirmDispatch] ====== ERROR ======');
            console.error(`[confirmDispatch] ${e.message}`);
            console.error(e.stack);
            SentryErrorLogging(e);
            return res.status(500).send({
                details: 'Service currently unavailable.',
                error: e.message
            });
        }
    }
    
      async resendNotifications(req, res) {
        try {
            const { dispatchId } = req.body;
            
            if (!dispatchId) {
                return res.status(400).send({ details: 'Dispatch ID is required.' });
            }
    
            const existingDispatch = await req.prisma.dispatch.findUnique({
                where: { id: dispatchId },
                include: {
                    trip: {
                        include: {
                            bookings: {
                                include: {
                                    booking: {
                                        include: {
                                            user: true,
                                            stage: true,
                                        },
                                    },
                                },
                            },
                            route: true,
                        },
                    },
                    driver: true,
                },
            });
    
            if (!existingDispatch) {
                return res.status(404).send({ details: `Dispatch with ID ${dispatchId} not found.` });
            }
    
            // Send notifications to users associated with bookings
            const bookingUsers = existingDispatch.trip.bookings.map(
                (tripConnection) => tripConnection.booking.user
            );
    
            // const userNotifications = bookingUsers.map(async (user) => {
            //     const passenger_name = user.username;
            //     const route = existingDispatch.trip?.route?.route_code || 'N/A';
            //     const stage = existingDispatch.trip?.bookings[0]?.booking?.stage?.name || 'N/A';
            //     const trip_date = existingDispatch.trip?.trip_date ? existingDispatch.trip.trip_date.toISOString().split('T')[0] : 'N/A';
            //     const trip_code = existingDispatch.trip?.trip_code || 'N/A';
    
            //     const bookingUserConfirmation = newBookingsMailAlert(passenger_name, route, stage, trip_date, trip_code);
            //     await queueMail(req.prisma, 'Dispatch Confirmation Resent', user.email, bookingUserConfirmation);
            // });
    
            // Resend notification to the driver, if assigned
            const driverNotification = existingDispatch.driver
                ? await queueFirebaseNotifications(
                    req.prisma,
                    "Resent Trip Assignment",
                    `Resending dispatch notification for ${existingDispatch?.dispatch_code || ''}`,
                    existingDispatch.driver.deviceToken
                )
                : null;
    
            // Execute all notification tasks
            // await Promise.all([driverNotification, ...userNotifications]);
            await Promise.all([driverNotification]);
    
            return res.status(200).send({
                details: 'Notifications resent successfully for the specified dispatch.',
            });
        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            return res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async recoverDispatch(req, res){
        try {
            const { id } = req.body;
            
            if (!id) {
                return res.status(400).send({ details: 'Dispatch ID is required.' });
            }
            
            const existingDispatch = await req.prisma.dispatch.findUnique({
                where:{id}
            })
            
            if(!existingDispatch){
                return res.status(404).send({ details: `Dispatch with ID ${id} not found.` });
            }

            if( existingDispatch.status === "COMPLETED" ||existingDispatch.status === "CANCELLED" ){
                return res.status(404).send({ details: `Dispatch with status ${existingDispatch.status.toLowerCase()} cannot be recovered. ` });
            }

            // Update the dispatch status
            await req.prisma.dispatch.update({
                where:{id},
                data:{
                    vehicle_id:null,
                    is_confirmed: false,
                    is_accepted: false,
                    driver_id:null,
                    status: 'NEW'
                }
            })

            return {
                details: 'Dispatch recovered successfully.',
            }
            
        }catch(error){
            console.error("Error:", e);
            SentryErrorLogging(e);
            return res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }


    async runCreateTripsFunction(req, res) {
        try {
            const user = req.user;
            let { start_date, end_date, route_type, client } = req.body;
            await req.prisma.UserLogs.create({
                data: {
                    user: {connect: { id: user.id } },
                    action: `Attempt to run trips for date ${start_date} - ${end_date}`,
                    created_at: new Date(),
                }
            });
            const result = await createOrAssignTrips(req.prisma, {
                start_date,end_date,route_type,client
            }); 
            console.log("Result from createOrAssignTrips:", result);
            if (!result || typeof result !== 'object') {
                return res.status(500).send({ details: 'Unexpected response from createOrAssignTrips.' });
            }
            if (result.error) {
                console.error("Error in createOrAssignTrips:", result.error);
                return res.status(500).send({ details: result.error });
            }
            console.log("Successfully created or allocated bookings to trips:", result);
            await req.prisma.UserLogs.create({
                data: {
                    user: {connect: { id: user.id } },
                    action: `Successfully run trips for date ${req.body?.start_date - req.body?.end_date || 'N/A'}`,
                    created_at: new Date(),
                }
            });
            return res.status(200).send(result);
        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            return res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    async processTripFunction(req, res) {
        try {
            const { bookingsToUpdate, dispatchesToDelete, dispatchesToCreate } = req.body;
    
            // Validate input arrays
            if (!Array.isArray(bookingsToUpdate) || !Array.isArray(dispatchesToDelete)) {
                return res.status(400).send({ details: 'Ensure you pass bookings and dispatch to be processed.' });
            }
    
            // 1. Delete dispatches
            if (dispatchesToDelete.length > 0) {
                await req.prisma.dispatch.deleteMany({
                    where: { id: { in: dispatchesToDelete } },
                });
            }

            // 2. Create new dispatches
            let virtualIdMap = {};
            if (dispatchesToCreate.length > 0) {
                for (const { id: virtualId, vehicle, tripId } of dispatchesToCreate) {
                    const created = await req.prisma.dispatch.create({
                        data: {
                            vehicle: {connect: {id: vehicle}},
                            status: 'COMPLETED',
                            trip: {connect: {id: tripId}}
                        },
                    });
                    virtualIdMap[virtualId] = created.id;
                }
            }

            // 3. Update bookings' dispatch_id
            if (bookingsToUpdate.length > 0) {
                const updateOps = bookingsToUpdate.map(({ booking_id, dispatch_id }) => {
                    let realDispatchId = dispatch_id;
                    if (dispatch_id && virtualIdMap[dispatch_id]) {
                        realDispatchId = virtualIdMap[dispatch_id];
                    }
                    return req.prisma.bookings.update({
                        where: { id: booking_id },
                        data: { dispatch_id: realDispatchId || null }
                    });
                });
                await Promise.all(updateOps);
            }

            await req.prisma.UserLogs.create({
                data: {
                    user: {connect: { id: req.user.id } },
                    action: `Successfully processed trip for trip ${req.body.tripId || 'N/A'}`,
                    created_at: new Date(),
                }
            });
    
            return res.status(200).send({
                details: 'Trip processing completed successfully.'
            });
    
        } catch (e) {
            console.error("Error:", e);
            SentryErrorLogging(e);
            return res.status(500).send({ details: 'Service currently unavailable.' });
        }
    }

    // Assumes: prisma is your Prisma client instance

    async  getLiveDispatchDetails(req, res) {
      try {
        const { id } = req.params;
    
        // Get today's date range in UTC
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
        let dispatchRecords = [];
    
        if (id) {
          // Single dispatch by id, regardless of trip_date
          const dispatch = await req.prisma.dispatch.findUnique({
            where: { id },
            select: {
              vehicle: { select: { registration: true } },
              driver: { select: { username: true, email: true, mobileNumber: true } },
              tripPathCoordinates: {
                take: 1,
                orderBy: { created_at: 'desc' },
              },
            },
          });
          if (!dispatch) {
            return res.status(404).send({ error: 'Dispatch not found' });
          }
          dispatchRecords = [dispatch];
        } else {
          // All active dispatches whose trip's trip_date is today
          dispatchRecords = await req.prisma.dispatch.findMany({
            where: {
              status: 'ACTIVE',              
            },
            select: {
              vehicle: { select: { registration: true } },
              driver: { select: { username: true, email: true, mobileNumber: true } },
              tripPathCoordinates: {
                take: 1,
                orderBy: { created_at: 'desc' },
              },
            },
          });
        }
    
        // Count active and dispatched for today only (for dashboard/live)
        const [activeCount, dispatchedCount] = await Promise.all([
          req.prisma.dispatch.count({
            where: {
              status: 'ACTIVE',
              vehicle_id: { not: null }          
            },
          }),
          req.prisma.dispatch.count({
            where: {
              status: 'DISPATCHED'
            },
          }),
        ]);
    
        const result = dispatchRecords.map(dispatch => ({
          ...dispatch,
          lastTripPathCoordinate: dispatch.tripPathCoordinates[0] || null,
          tripPathCoordinates: undefined,
        }));
    
        return res.status(200).send({
          dispatchRecords: result,
          activeCount,
          dispatchedCount,
        });
      } catch (error) {
        console.error('Error in getDispatchDetails:', error);
        return res.status(500).send({ error: 'Internal server error' });
      }
    }
            
    
}

module.exports = { TripHandler };

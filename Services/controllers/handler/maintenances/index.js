const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const {
    createRouteSchema,
    editRouteSchema,
    activateDeactivateRouteSchema,
    createChargeSchema,
    editChargeSchema,
    createUserTypeSchema,
    editUserTypeSchema,
    createVehicleSchema,
    createStageSchema,
    updateVehicleSchema,
    createDriverContractSchema,
    updateDriverDetailsSchema,
    revokeDriverContractSchema,
    createPassengerContractSchema,
    updateStageSchema
} = require('../../schema/maintenances/');
const uploadQueue = require('../../../utils/queue');


class Maintenances {

    async createRoute(req, res) {
        try {
            const { error } = createRouteSchema.validate(req.body);
            if (error) return res.status(400).send({ details: error.details[0].message });
    
            const { 
                start_point, 
                start_point_coordinates,
                end_point_coordinates,
                vehicle_id,
                end_point,
                route_code,
                estimate_length,
                route_type,
                session,
                agency_id,
            } = req.body;
    
            const routeData = {
                start_point, 
                start_point_coordinates,
                end_point_coordinates,
                end_point,
                route_code,
                estimate_length: parseFloat(estimate_length),
                route_type,
                session,
                vehicle_id,
                agency_id
            };

            console.log("routeData",routeData)
    
            const route = await req.prisma.Route.create({
                data: routeData,
            });

            if (vehicle_id) {

                req.prisma.vehicleRouteAssignment.updateMany({
                    where: {
                        OR: [
                            { vehicleId: vehicle_id, status: true },
                            { route_id: route.id, status: true }
                        ]
                    },
                    data: { status: false },
                })
                
        
                req.prisma.vehicleRouteAssignment.create({
                    data: {
                        vehicleId: vehicle_id,
                        route_id: route.id,
                        status: true,
                    },
                })

                console.log("done");
            }

    
            await req.prisma.userLogs.create({
                data: {
                    user:{
                        connect:{
                            id:req.user.id
                        }
                    },
                    action: `Created New route ${route_code}.`
                }
            });
    
            return res.status(201).send({ message: 'Route created successfully' });
        } catch (e) {
            console.log("error: ", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async createVehicle(req, res) {
        const {
            registration, capacity, fleet_number, driver_id, next_inspection,
            status, ownership, fuel_type, make, model, service_mileage,
            current_mileage, km_litre, route_id // Added route_id here
        } = req.body;
        
        const regNo = registration.toUpperCase().replace(/\\s+/g, '');
    
        // Validate request data
        const { error } = createVehicleSchema.validate(req.body);
        if (error) {
            console.log("Validation error:", error);
            return res.status(400).send({ details: 'Invalid data in request body' });
        }
    
        try {
            const existingVehicle = await req.prisma.vehicle.findMany({ where: { registration: regNo } });
            
            if (existingVehicle.length) {
                return res.status(400).send({ details: 'A vehicle with this registration already exists' });
            }
    
            const existingFleetVehicle = await req.prisma.vehicle.findMany({ where: { fleet_number: fleet_number } });
            if (existingFleetVehicle.length) {
                return res.status(400).send({ details: 'A vehicle with this fleet number already exists' });
            }

    
            // Create the new vehicle record
            const newVehicle = await req.prisma.vehicle.create({
                data: {
                  registration: regNo,
                  fleet_number: fleet_number,
                  default_driver: driver_id ? { connect: { id: driver_id } } : undefined,
                  status: status,
                  ownership: ownership,
                  fuel_type: fuel_type,
                  make: make,
                  model: model,
                  service_mileage: service_mileage || 0, // Provide a default value or ensure non-null
                  current_mileage: current_mileage || 0, // Provide a default value or ensure non-null
                  next_inspection: next_inspection ? new Date(next_inspection) : null,
                  insurance_expiry: null, // Leave null if not provided
                  km_litre: km_litre || null,
                  capacity: capacity,
                },
              });              
    
            // If a default route is provided, assign this vehicle as the default vehicle for the route
            if (route_id) {
                await req.prisma.route.update({
                    where: { id: route_id },
                    data: { vehicle_id: newVehicle.id } // Set this vehicle as the default for the route
                });
    
                // Deactivate other assignments and create a new active assignment
                await req.prisma.vehicleRouteAssignment.updateMany({
                    where: {
                        OR: [
                            { vehicleId: newVehicle.id, status: true },
                            { route_id: route_id, status: true }
                        ]
                    },
                    data: { status: false },
                });
    
                await req.prisma.vehicleRouteAssignment.create({
                    data: {
                        vehicleId: newVehicle.id,
                        route_id: route_id,
                        status: true,
                    }
                });
            }
    
            res.status(201).send({ details: 'Vehicle created successfully' });
        } catch (e) {
            console.error('Error in createVehicle:', e);
    
            if (e.code === 'P2002' && e.meta && e.meta.target && e.meta.target.includes('registration')) {
                return res.status(400).send({ details: 'A vehicle with this registration already exists' });
            }
    
            if (!res.headersSent) {
                res.status(500).send({ details: 'Service currently unavailable' });
            }
        }
    }
       

    async bulkUploadVehicle(req, res) {
        const { file } = req.body;  
        console.error('file scheduling job:', file);        
        if (!file) {
            return res.status(400).send({ details: 'Base64 string is required' });
        }        
        try {
            const job = await uploadQueue.add({ file });
            await req.prisma.jobQueue.create({
                data: {
                    queueId: job.id,
                    description: 'Bulk upload of vehicles',
                    status: 'pending',
                    scheduledTime: new Date(), 
                }
            });
            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Bulk upload of vehicles scheduled. Job id ${job.id}`
                }
            });
            console.log(`Job ID: ${job.id}`);        
            res.status(202).send({ details: 'Job scheduled successfully' });
        } catch (e) {
            console.error('Error scheduling job:', e);            
            SentryErrorLogging(e);
            if (!res.headersSent) {
                res.status(500).send({ details: 'Service currently unavailable' });
            }
        }
    }

    async createRouteStage(req, res) {
        try {
            const { error } = createStageSchema.validate(req.body);
            if (error) {
                console.log("Validation error:", error);
                return res.status(400).send({ details: 'Invalid data in request body' });
            }
            const { name, routeId, coordinates, distance_from_source } = req.body;

            const whereClause = {};

            if (name) whereClause.name = name;
            if (routeId) whereClause.routeId = routeId;
            if (coordinates) whereClause.coordinates = coordinates;

            const existingStage = await req.prisma.Stage.findMany({
                where: whereClause
            });

            if (existingStage.length) {
                return res.status(400).send({ details: 'A similar stage already exists' });
            }
            
            await req.prisma.Stage.create({
                data: {
                    name,
                    routeId:routeId,
                    coordinates,
                    distance_from_source: parseFloat(distance_from_source)
                }
            });
            
            res.status(201).send({ details: 'Stage created successfully' });
        } catch (e) {
            console.error('Error in createVehicle:', e);
        
            if (e.code === 'P2002' && e.meta && e.meta.target && e.meta.target.includes('registration')) {
                return res.status(400).send({ details: 'A vehicle with this registration already exists' });
            }
        
            if (!res.headersSent) {
                res.status(500).send({ details: 'Service currently unavailable' });
            }
        }
    } 

    async updateRouteStage(req, res) {
        try {
            const { error } = updateStageSchema.validate(req.body);
            if (error) {
                console.log("Validation error:", error);
                return res.status(400).send({ details: 'Invalid data in request body' });
            }
            const { name, id, coordinates, distance_from_source } = req.body;

            const existingStage = await req.prisma.Stage.findMany({
                where: {
                    id:id
                }
            });

            if (!existingStage.length) {
                return res.status(400).send({ details: 'Ensure the stage exists first.' });
            }
            
            await req.prisma.Stage.update({
                where:{id},
                data: {
                    name,
                    coordinates,
                    distance_from_source: parseFloat(distance_from_source)
                }
            });
            
            res.status(201).send({ details: 'Stage updated successfully' });
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    

    async updateRoute(req, res) {
        // const { error } = editRouteSchema.validate(req.body);
        // if (error) return res.status(400).send({ details: error.details[0].message });
    
        try {
            const { id, start_point,start_point_coordinates, end_point, session,end_point_coordinates,vehicle_id, agency_id, route_code, estimate_length, status } = req.body;
    
            const operations = [];

            if (vehicle_id) {
                operations.push(
                    req.prisma.vehicleRouteAssignment.updateMany({
                        where: {
                            OR: [
                                { vehicleId: vehicle_id, status: true },
                                { route_id: id, status: true }
                            ]
                        },
                        data: { status: false },
                    })
                );
            
                operations.push(
                    req.prisma.vehicleRouteAssignment.create({
                        data: {
                            vehicleId: vehicle_id,
                            route_id: id,
                            status: true,
                        },
                    })
                );
            } else {
                operations.push(
                    req.prisma.vehicleRouteAssignment.updateMany({
                        where: {
                            route_id: id,
                            status: true,
                        },
                        data: { status: false },
                    })
                );
            }

            let estimateLength = parseFloat(estimate_length);
            if (isNaN(estimateLength)) {
            estimateLength = null; // or some default fallback value
            }
            
            operations.push(
                req.prisma.route.update({
                    where: { id },
                    data: {
                        start_point,
                        end_point,
                        start_point_coordinates,
                        end_point_coordinates,
                        vehicle_id: vehicle_id,
                        agency_id:agency_id,
                        route_code,
                        estimate_length: estimateLength,
                        status,
                        session,
                        updated_at: new Date(),
                    },
                })
            );
            
            await req.prisma.$transaction(operations);            
                
            return res.status(200).send({ message: 'Route updated successfully' });
        } catch (e) {
            SentryErrorLogging(e);
            console.log(e);
    
            return res.status(500).send({ details: 'Service currently unavailable' });
        }
    }  

    async activateDeactivateRoute(req, res) {
        const { error } = activateDeactivateRouteSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const { id, status } = req.body;
            await req.prisma.Route.update({
                where: { id },
                data: { status }
            });
            return { message: `Route ${status ? 'activated' : 'deactivated'} successfully`};
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchRoutes(req, res) {
        try {
            const routes = await req.prisma.Route.findMany({                
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    _count: {
                        select: {
                            stages: true,
                            trips: true
                        }
                    },client:{
                        select:{
                            name:true,
                            id:true
                        }
                    }
                }
            });
    
            const routesWithCounts = routes.map(route => ({
                ...route,
                session: route.route_type === 'SECURITY' ? route?.session?.toLowerCase() : 'Inbound, Outbound',
                stagesCount: route._count.stages,
                completedTripsCount: route._count.trips,
                client: route.client.name,
                clientId: route.client.id,
            }));
    
            return { routes: routesWithCounts };
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    

    async fetchRouteDetails(req, res) {
        try {
            const { id } = req.body;
    
            // Fetch route details with valid count fields
            const route = await req.prisma.route.findUnique({
                where: { id: id },
                select: {
                    id: true,
                    start_point: true,
                    session: true,
                    default_vehicle: true,
                    start_point_coordinates: true,
                    end_point: true,
                    end_point_coordinates: true,
                    route_code: true,
                    route_type: true,
                    status: true,
                    estimate_length: true,
                    created_at: true,
                    updated_at: true,
                    stages: {
                        select: {
                            id: true,
                            name: true,
                            coordinates: true,
                            distance_from_source: true,
                        }
                    },
                    _count: {
                        select: {
                            stages: true,
                        }
                    }
                }
            });
    
            if (!route) {
                return res.status(404).send({ details: 'Route not found' });
            }
    
            const routeDetails = {
                id: route.id,
                start_point: route.start_point,
                start_point_coordinates: route.start_point_coordinates,
                end_point: route.end_point,
                session: route.route_type === 'SECURITY' ? route.session : 'INBOUND,OUTBOUND',
                route_code: route.route_code,
                end_point_coordinates: route.end_point_coordinates,
                billing_length: route.billing_length,
                estimate_length: route.estimate_length,
                created_at: route.created_at,
                updated_at: route.updated_at,
                status: route.status,
                stages: route.stages,
                stages_count: route._count.stages,
                vehicle_id: route.default_vehicle?.id,                
                registration: route.default_vehicle?.registration,                
                fleet_number: route.default_vehicle?.fleet_number,                
                bookings_count: await req.prisma.bookings.count({
                    where: { route_id: route.id }
                }),
            };
    
            res.status(200).send(routeDetails);
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchRouteBookings(req, res) {
        try {
            const { id } = req.body;
    
            const route = await req.prisma.route.findUnique({
                where: { id: id },
                select: {                    
                    bookings: {
                        select: {
                            id: true,
                            user: {
                                select: {
                                    id: true,
                                    username: true,
                                    email: true
                                }
                            },
                            status: true,
                            created_at: true,
                            updated_at: true
                        }
                    }
                }
            });
    

        const flattenedBookings = route.bookings.map(booking => ({
            booking_id: booking.id,
            user_id: booking.user.id,
            username: booking.user.username,
            email: booking.user.email,
            status: booking.status,
            trip_category: booking.trip_category,
            completion_Status: booking.completion_Status,
            created_at: booking.created_at,
            updated_at: booking.updated_at
        }));

        res.status(200).send(flattenedBookings || []);

        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async fetchTripBookings(req, res) {
        try {
            const { id } = req.body;
    
            const trip = await req.prisma.Trip.findUnique({
                where: { id: id },                
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    bookings: {
                        select: {
                            id: true,
                            user: {
                                select: {
                                    id: true,
                                    username: true,
                                    email: true
                                }
                            },
                            pickupLocation: true,
                            dropoffLocation: true,
                            status: true,
                            cost: true,
                            created_at: true,
                            updated_at: true,
                            feedback: {
                                select: {
                                    rating: true,
                                    comment: true
                                }
                            },
                            approval: {
                                select: {
                                    id: true,
                                    status: true,
                                    feedback: true
                                }
                            }
                        }
                    }
                }
            });
    
            if (!trip) {
                return res.status(200).send([]);
            }
    
            res.status(200).send(trip.bookings);
        } catch (error) {
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async fetchRouteTrips(req, res) {
        try {
            const { id } = req.body;
    
            const trips = await req.prisma.Trip.findMany({
                where: { route_id: id },
                orderBy: { created_at: 'desc' },
                take: 1000,
                select: {
                    id: true,
                    trip_code: true,
                    trip_date: true,
                    trip_status: true,
                    created_at: true,
                    updated_at: true,
                }
            });
    
            res.status(200).send(trips);
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchRouteStages(req, res) {
        try {
            const { id } = req.body;
    
            const route = await req.prisma.Route.findUnique({
                where: { id: id },
                include: {
                    stages: {
                        orderBy: { distance_from_source: 'desc' },
                        select: {
                            id: true,
                            name: true,
                            distance_from_source: true,
                            created_at: true,
                            updated_at: true
                        }
                    }
                }
            });
    
            if (!route) {
                return res.status(200).send([]);
            }
    
            const stages = route.stages;
    
            res.status(200).send(stages);
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchStageById(req, res) {
        try {
            const { id } = req.params;
    
            const stage = await req.prisma.stage.findUnique({
                where: { id: id },
                include: {
                    route: {
                        select: {
                            id: true,
                            start_point: true,
                            end_point: true 
                        }
                    }
                }
            });
    
            if (!stage) {
                return res.status(200).send([]);
            }
    
            res.status(200).send(stage);

        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async createCharge(req, res) {
        try{
        const { error } = createChargeSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });
        
        const { vehicleId, km_litre, cost_litre,driver_cost_hr, charge_per_km } = req.body;
        await req.prisma.Charge.create({
            data: {
                vehicleId,
                km_litre,
                cost_litre,
                driver_cost_hr,
                charge_per_km
            }
        });
        await req.prisma.userLogs.create({
            data: {
                    user: { connect: { id: req.user.id } },
                action: `Created new Charge`
            }
        });
        res.status(200).send({ details: 'Charge created successfully' })
    } catch (e) {
        console.log("error:", e)
        SentryErrorLogging(e);
        res.status(500).send({ details: 'Service currently unavailable' });
    }
    }

    async updateCharge(req, res) {
        const { error } = editChargeSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const { id, type, amount } = req.body;
            const updatedCharge = await req.prisma.Charge.update({
                where: { id },
                data: {
                    type,
                    amount
                }
            });
            return { message: 'Charge updated successfully', charge: updatedCharge };
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchCharges(req, res) {
        try {
            const charges = await req.prisma.Charge.findMany({
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    vehicle: {
                        select: {
                            type: true,
                            capacity: true,
                        }
                    }
                }
            });
    
            // Map the charges to include vehicle_type and vehicle_capacity directly
            const mappedCharges = charges.map(charge => ({
                ...charge,
                vehicle_type: charge.vehicle.type,
                vehicle_capacity: charge.vehicle.capacity,
                vehicle: undefined
            }));
    
            res.status(200).send(mappedCharges);
        } catch (e) {
            SentryErrorLogging(e);
            console.log('error: ', e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async createUserType(req, res) {
        const { error } = createUserTypeSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const { role } = req.body;
            const newUserType = await req.prisma.UserRoleEnum.create({
                data: {
                    role
                }
            });
            return { message: 'User type created successfully', userType: newUserType }
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateUserType(req, res) {
        const { error } = editUserTypeSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const { id, role } = req.body;
            const updatedUserType = await req.prisma.UserRoleEnum.update({
                where: { id },
                data: {
                    role
                }
            });
            return { message: 'User type updated successfully', userType: updatedUserType };
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }   

    async fetchUserTypes(req, res) {
        try {
            const userTypes = await req.prisma.UserRoleEnum.findMany();
            return userTypes
        } catch (e) {
            SentryErrorLogging(e);
            console.log("error: ",e)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchVehicles(req, res) {
        try {
            let vehicles;
            if (req.user.role === 'SUPERADMIN' || req.user.role === 'ADMIN') {
                vehicles = await req.prisma.Vehicle.findMany({
                    orderBy: { created_at: 'desc' },
                    take: 1000,
                    include: {
                        route_assignments: {
                            where: { status: true }, 
                            include: {
                                route: true,
                            }
                        },
                        default_driver:{
                            select:{
                                username:true,
                                email:true
                            }
                        },
                        vehicle_incidents: true,
                        fueling_records: true,
                        // Added to fetch the default route directly related to the vehicle
                        route: {
                            select: {
                                route_code: true,
                                start_point: true,
                                end_point: true,
                            }
                        }
                    },
                });
            } else {
                vehicles = await req.prisma.Vehicle.findMany({
                    orderBy: { created_at: 'desc' },
                    take: 1000,
                    include: {
                        route_assignments: {
                            include: {
                                route: true,
                            }
                        },
                        default_driver:{
                            select:{
                                username:true,
                                email:true
                            }
                        },
                        driver_assignments: true,
                        vehicle_incidents: true,
                        trip_records: {
                            include: {
                                fueling_record: true,
                            },
                        },
                        fueling_records: true,
                        route: {  // Include default route where vehicle_id matches
                            select: {
                                route_code: true,
                                start_point: true,
                                end_point: true,
                            }
                        }
                    },
                });
            }
    
            const formattedVehicles = vehicles.map(vehicle => {
                const vehicle_id = vehicle.id;
                const vehicleDetail = vehicle || {};
                const {
                    id,
                    created_at: detail_created_at,
                    updated_at: detail_updated_at,
                    ...vehicleDetailsRest
                } = vehicleDetail;
    
                const activeRouteAssignment = vehicle.route_assignments?.length > 0 ? vehicle.route_assignments[0] : null;
                const routeDetails = activeRouteAssignment ? {
                    route_code: activeRouteAssignment.route.route_code,
                    start_point: activeRouteAssignment.route.start_point,
                    end_point: activeRouteAssignment.route.end_point,
                } : null;
    
                return {
                    id: vehicle_id,
                    ...vehicleDetailsRest, 
                    created_at: vehicleDetail.created_at,
                    default_driver: vehicleDetail?.default_driver?.username || 'N/A',
                    driver_assignments: vehicle.driver_assignments,
                    incidents: vehicle.vehicle_incidents,
                    trip_records: vehicle?.trip_records?.map(trip => ({
                        start_mileage: trip.start_mileage,
                        end_mileage: trip.end_mileage,
                        fueling_records: trip.fueling_record,
                    })),
                    fueling_records: vehicle.fueling_records,
                    default_route: vehicle.route ? vehicle.route[0]?.route_code : 'N/A',
                    ...routeDetails 
                };
            });
    
            res.status(200).send(formattedVehicles);
        } catch (e) {
            console.log("ERROR: " + e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    
    async fetchAvailableVehicles(req, res) {
        try {
            const { vehicle_id } = req.query;
            console.log("vehicle_id", vehicle_id);
            let vehicles;
            if(vehicle_id){
                vehicles = await req.prisma.vehicle.findMany({
                    where: {
                        AND: [
                            {
                                NOT: { id: vehicle_id }, 
                            },
                            {
                                is_engaged: false, 
                            },
                        ],
                    },
                    orderBy: { created_at: 'desc' },
                    take: 1000,
                });
            }else{
                vehicles = await req.prisma.vehicle.findMany({
                    // where: {
                    //     is_engaged: false
                    // },
                    orderBy: { created_at: 'desc' },
                    take: 1000,
                });
            }
    
            const availableVehicles = vehicles.map((vehicle) => ({
                id: vehicle.id,
                registration: vehicle.registration,
                created_at: vehicle.created_at,
                fleet_number: vehicle.fleet_number,
                driver_id: vehicle.driver_id,
                status: vehicle.status,
                ownership: vehicle.ownership,
            }));
    
            res.status(200).send(availableVehicles);
        } catch (error) {
            console.log("ERROR: " + error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async fetchVehicle(req, res) {
        try {
            const id = req.params.id;
    
            const vehicle = await req.prisma.Vehicle.findUnique({
                where: {
                    id: id,
                },
                include: {
                    route_assignments: {
                        include:{
                            route: true,
                        }
                    },
                    vehicle_incidents: true,
                    default_driver: {
                        select: {
                            username: true,
                            email: true,
                        },
                    },
                    trip_dispatch: {
                        include: {
                            driver: {
                                select: {
                                    username: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
            });
    
            if (!vehicle) {
                return res.status(404).send({ error: 'Vehicle not found' });
            }
    
    
            // Find the active route assignment
            const activeRouteAssignment = vehicle.route_assignments.find(assignment => assignment.status === true);
    
            // Map through trip_dispatches and format the required fields
            const dispatches = vehicle.trip_dispatch.map(dispatch => {
                const trip = dispatch.trip_connection?.trip; // Assuming at least one tripBooking exists per dispatch
                const route = trip?.route;
    
                return {
                    dispatch_code: dispatch.dispatch_code,
                    route_code: route?.route_code,
                    start_point: route?.start_point,
                    end_point: route?.end_point,
                    dispatch_status: dispatch.status,
                    driver_name: dispatch.driver?.username || 'N/A',
                    trip_date: trip?.trip_date,
                    passengers_count: 0,  // Number of tripBookings as passengers count
                };
            });
    
            const vehicleDetails = {
                ...vehicle,
                route_code: activeRouteAssignment?.route?.route_code,
                start_point: activeRouteAssignment?.route?.start_point,
                end_point: activeRouteAssignment?.route?.end_point,
                trip_dispatch: dispatches,
            };
    
    
            res.status(200).send(vehicleDetails);
        } catch (e) {
            console.log(e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }    

    async updateVehicle(req, res) {
        const { error } = updateVehicleSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });
    
        try {
            const reqBody = req.body;
            if (reqBody.driver_id) {
                const driver = await req.prisma.user.findUnique({ where: { id: reqBody.driver_id } });
                if (!driver) {
                    return res.status(400).send({ details: 'Invalid driver ID' });
                }
            }
    
            const vehicleUpdateData = {
                registration: reqBody.registration,
                fleet_number: reqBody.fleet_number,
                driver_id: reqBody.driver_id || undefined,
                status: reqBody.status,
                ownership: reqBody.ownership,
                fuel_type: reqBody.fuel_type,
                make: reqBody.make,
                model: reqBody.model,
                capacity: reqBody.capacity,
                current_mileage: reqBody.current_mileage || undefined,
                service_mileage: reqBody.service_mileage || undefined,
                next_inspection: reqBody.next_inspection || undefined,
                km_litre: reqBody.km_litre,
                updated_at: new Date(),
            };

    
            await req.prisma.$transaction([
                req.prisma.Vehicle.update({
                    where: { id: reqBody.id },
                    data: vehicleUpdateData,
                }),

                req.prisma.userLogs.create({
                    data: {
                        user: { connect: { id: req.user.id } },
                        action: 'updated vehicle Details.',
                    },
                }),
            ]);
    
            res.status(200).send({ message: 'Vehicle updated successfully' });
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async activateDeactivateVehicle(req, res) {
        const { id } = req.params;
        try {
            const currentState = await req.prisma.Vehicle.findMany({
                where: { id },
                select: { status: true }
            });
            if(currentState.length){
                if(currentState[0].status === 'ACTIVE'){
                    await req.prisma.Vehicle.update({
                        where: { id },
                        data: {
                            status:'INACTIVE'
                        }
                    });
                }else{
                    await req.prisma.Vehicle.update({
                        where: { id },
                        data: {
                            status:'ACTIVE'
                        }
                    });
                }
            }else{
                res.status(400).send({
                    details: 'Vehicle not found'
                })
            }
            return { message: 'Vehicle updated successfully' }
        } catch (e) {
            console.log("Error:", e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchDrivers(req, res) {
        try {
            const drivers = await req.prisma.User.findMany({
                where:{
                    roles: 'DRIVER',
                },
                orderBy: { created_at: 'desc' },
                take: 1000,
            });    
    
            res.status(200).send(drivers);
        } catch (e) {
            console.log("ERROR: " + e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchDriverDetails(req, res) {
        try {
            const id  = req.params.id;
            const driver = await req.prisma.User.findUnique({
                where:{
                    id: id,
                },
                include:{
                    driverContract:true
                }
            });    
    
            res.status(200).send(driver);
        } catch (e) {
            console.log("ERROR: " + e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async fetchDriverContracts(req, res) {
        try {
            const id  = req.params.id;
            const driverContracts = await req.prisma.DriverContract.findMany({
                where:{
                    userId: id,
                },orderBy: {
                    start_date: 'desc'
                }
            });    
    
            res.status(200).send(driverContracts);
        } catch (e) {
            console.log("ERROR: " + e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async createDriverContract(req, res) {
        const { error } = createDriverContractSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const data = req.body;
            const driverContracts = await req.prisma.DriverContract.findMany({
                where:{
                    userId: data.driver_id,
                    status: 'ACTIVE',
                }
            });  
            console.log(driverContracts)
            if(driverContracts.length){
                console.log(driverContracts)
                return res.status(400).send({ details: 'Driver contract already available' });
            }
            
            await req.prisma.DriverContract.create({
                data: {
                    type:data.type,
                    start_date:new Date(data.start_date), 
                    expiry_date:new Date(data.expiry_date),
                    status: 'ACTIVE',
                    user:{
                        connect:{
                            id: data.driver_id
                        }
                    }
                }
            });
            await req.prisma.userLogs.create({
                data: {
                    user: {
                        connect:{
                            id: req.user.id
                        }
                    },
                    action: `Created New driver contract for driver ${data.driver_id}.`
                }
            });
            return { message: 'Contract created successfully' }
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async createPassengerContract(req, res) {
        const { error } = createPassengerContractSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const data = req.body;
            const passengerContracts = await req.prisma.PassengerContract.findMany({
                where:{
                    userId: data.passenger_id,
                    status: 'ACTIVE',
                }
            });  
            console.log(passengerContracts)
            if(passengerContracts.length){
                console.log(passengerContracts)
                return res.status(400).send({ details: 'Passenger contract already available' });
            }
            
            const newContract = await req.prisma.PassengerContract.create({
                data: {
                    start_date:new Date(data.start_date), 
                    expiry_date:new Date(data.expiry_date),
                    status: 'ACTIVE',
                    user:{
                        connect:{
                            id: data.passenger_id
                        }
                    }
                }
            });
            await req.prisma.PassengerContractRenewal.create({
                data: {
                    PassengerContract:{
                        connect:{
                            id: newContract.id
                        }
                    },
                    renewer:{
                        connect:{
                            id: req.user.id
                        }
                    }
                }
            });
            await req.prisma.userLogs.create({
                data: {
                    userId: req.user.id,
                    action: `Created New Passenger contract for driver ${data.passenger_id}.`
                }
            });
            return { message: 'Contract created successfully' }
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async revokeDriverContract(req, res) {
        const { error } = revokeDriverContractSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const data = req.body;
            const driverContracts = await req.prisma.DriverContract.findMany({
                where:{
                    userId: data.driver_id,
                    status: 'ACTIVE',
                }
            });  
            console.log(driverContracts)
            if(!driverContracts.length){
                return res.status(400).send({ details: 'No current active contract.' });
            }
            for (let i = 0; i < driverContracts.length; i++){
                const contract = driverContracts[i];
                console.log(contract)
                await req.prisma.DriverContract.update({
                    where:{
                        id: contract.id
                    },
                    data: {
                        status: 'INACTIVE',
                    }
                });
            }
            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Revoked contract for driver ${data.driver_id}.`
                }
            });
            return { message: 'Contract revoked successfully' }
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateDriverDetails(req, res) {
        const { error } = updateDriverDetailsSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const data = req.body;
            await req.prisma.User.update({
                where:{
                    id : data.id
                },
                data: {...data }
            });
            await req.prisma.userLogs.create({
                data: {
                    user: { connect: { id: req.user.id } },
                    action: `Updated driver details ${data.id}.`
                }
            });
            return { message: 'Updated driver details successfully' }
        } catch (e) {
            console.log(e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async activateDeactivateDriver(req, res) {
        const { id } = req.params;
        try {
            const currentState = await req.prisma.User.findMany({
                where: { id },
                select: { status: true }
            });
            if(currentState.length){
                if(currentState[0].status === 'ACTIVE'){
                    await req.prisma.User.update({
                        where: { id },
                        data: {
                            status:'INACTIVE'
                        }
                    });
                }else{
                    await req.prisma.User.update({
                        where: { id },
                        data: {
                            status:'ACTIVE'
                        }
                    });
                }
            }else{
                res.status(400).send({
                    details: 'Driver not found'
                })
            }
            return { message: 'Driver updated successfully' }
        } catch (e) {
            console.log("Error:", e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

}

module.exports = {
    Maintenances
};

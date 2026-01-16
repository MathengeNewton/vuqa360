const { createAgencySchema, createAgencyUserSchema, createAgencyDepartmentSchema } = require('../../schema/agencies/agencies.js');
const { hashPassword } = require('../../../utils/hash.js');
const { registerAgencyOrganisationUserEmail } = require('../../../mails/AgencyMailTemplates.js');
const { queueMail } = require('../../../utils/Queues.js');
const { SentryErrorLogging } = require('../../../utils/exceptionHandler.js');

const generateRandomString = (length) => {
    let result = '';
    const characters = '0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
};

const today = new Date();
const endOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 2, 0); 
const beginningOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);


class AgencyHandler {

    async createAgencyFunc(req, res) {
        try {
            const request_object = req.body;
            const { error } = createAgencySchema.validate(request_object);
            if (error) {
                console.log('Validation error:', error);
                return res.status(403).send({ details: 'Check payload data and try again' });
            }
    
            const existing_agency = await req.prisma.agency.findFirst({
                where: {
                    name: request_object.name,
                    agencyType: request_object.type
                }
            });
    
            if (existing_agency) {
                return res.status(400).send({ details: 'Organisation with similar name and of the same type exists.' });
            }
    
            await req.prisma.agency.create({
                data: {
                    name: request_object.name,
                    agencyType: request_object.type,
                    parentAgencyId: request_object.parentAgencyId || null,
                }
            });
    
            await req.prisma.userLogs.create({
                data: {
                    user:{
                        connect:{
                            id:req.user.id
                        }
                    },
                    action: `Agency ${request_object.name} created.`
                }
            });
    
            return { details: 'Agency created successfully.' }; 
        } catch (e) {
            if (e.code === 'P2002' && e.meta.target.includes('name')) {
                return { details: 'An Agency with this name already exists' };
            } else {
                console.log("error: ", e)   
                SentryErrorLogging(e);
                return { details: 'Service currently unavailable' };
            }
        }
    }
    
    async readAgencies(req, res) {
        try {
            // Fetch agencies with users and sub-agencies (recursively)
            let agencies = await req.prisma.agency.findMany({
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    users: { // Include all users under the agency
                        select: { id: true }
                    },
                    subAgencies: { // Include sub-agencies recursively
                        include: {
                            users: {
                                select: { id: true }
                            },
                            subAgencies: {
                                include: {
                                    users: {
                                        select: { id: true }
                                    }
                                }
                            }
                        }
                    },
                }
            });
    
            const result = agencies.filter(agency => agency.agencyType === 'SUPERCAPACCOUNT')
                .map(agency => ({
                    id: agency.id,
                    name: agency.name,
                    staffcount: agency.users.length, // Total users under this agency
                    agencies: agency.subAgencies.length, // Count of immediate sub-agencies
                    date_created: agency.created_at,
                    is_active: agency.status ? 'ACTIVE' : 'INACTIVE',
                    agency_type: agency.agencyType,
                    route_type: agency.route_type,
                    allUsers: agency.users.concat(
                        ...agency.subAgencies.map(subAgency => subAgency.users).flat(), // All users in sub-agencies
                    ),
                    allSubAgencies: agency.subAgencies.concat(
                        ...agency.subAgencies.map(subAgency => subAgency.subAgencies).flat() // All sub-agencies under this agency
                    ),
                }));
    
            const totalAgencies = agencies.filter(agency => agency.status).length;
            const totalCAP = agencies.filter(agency => agency.status && agency.agencyType === 'CAPACCOUNT').length;
            const totalSuperCAP = agencies.filter(agency => agency.status && agency.agencyType === 'SUPERCAPACCOUNT').length;
    
            const statistics = {
                totalAgencies,
                totalCAP,
                totalSuperCAP,
            };
    
            res.status(200).send({ data: result, statistics: statistics });
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readLeanAgencies(req, res) {
        try {
            const leanAgencies = await req.prisma.agency.findMany({
                where: { agencyType: 'SUPERCAPACCOUNT' },
                orderBy: { created_at: 'desc' },
                take: 1000,
                select: { id: true, name: true, parentAgencyId: true, agencyType:true },
            });
            res.status(200).send({ data: leanAgencies });
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async readSuperCAPAgencies(req, res) {
        try {
            let agencies = await req.prisma.agency.findMany({
                    where:{                        
                        AND: [
                            {agencyType:'SUPERCAPACCOUNT'},
                            {status: true},
                        ]
                    },                    
                    orderBy: { created_at: 'desc' },
                    take: 1000,                   
                });
        
            res.status(200).send({data: agencies });
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }


    async readAgency(req, res) {
        try { 
            const { id } = req.body;
            const agency = await req.prisma.agency.findUnique({
                where: { id: id },
                include: {
                    subAgencies: {
                        select: { id: true }
                    },
                    users: {
                        select: { id: true }
                    }
                }
            });
        
            res.status(200).send({ agency });
        } catch (error) {
            SentryErrorLogging(error);
            console.log("error: ", error)
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateAgency(req, res) {
        try {
            const { id } = req.params;
            const { name, route_type } = req.body;
            const fetchAgency = await req.prisma.agency.findUnique({
                where: { id: id },
            });            
            if(fetchAgency){
                await req.prisma.agency.update({
                    where: { id },
                    data: { name, route_type: route_type.toUpperCase() }
                });    
                res.status(200).send({ details: 'Agency updated successfully' });
            }else{
                SentryErrorLogging(fetchAgency);
                res.status(404).send({ details: 'Agency not found.'});
            }
        } catch (error) {
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async activateDeactivateAgency(req, res) {
        try {
            const { id } = req.params;
            const fetchAgency = await req.prisma.agency.findUnique({
                where: { id: id },
            });            
            if(fetchAgency){
                await req.prisma.agency.update({
                    where: { id },
                    data: { 
                        status: !fetchAgency.status
                    }
                });  
              
                res.status(200).send({ details: 'Organisation updated successfully' });
            }else{
                SentryErrorLogging(fetchAgency);
                res.status(404).send({ details: 'Organisation not found.'});
            }
        } catch (error) {
            console.log(error)
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }   

    async readAgencyUsers(req, res) {
        try {
            const { id } = req.body;
    
            // Recursive function to get all sub-agency IDs
            const getAllSubAgencyIds = async (agencyId) => {
                let subAgencyIds = [agencyId];
    
                const subAgencies = await req.prisma.agency.findMany({
                    where: {
                        parentAgencyId: agencyId,
                    },
                    select: {
                        id: true,
                    },
                });
    
                for (const subAgency of subAgencies) {
                    const nestedSubAgencyIds = await getAllSubAgencyIds(subAgency.id);
                    subAgencyIds = [...subAgencyIds, ...nestedSubAgencyIds];
                }
    
                return subAgencyIds;
            };
    
            // Fetch all related agency IDs (including nested)
            const agencyIds = await getAllSubAgencyIds(id);
    
            // Fetch users from all related agencies
            const users = await req.prisma.user.findMany({
                where: {
                    agencyId: {
                        in: agencyIds,
                    },
                      NOT: {
                        roles: {
                        in: ['CAPADMIN', 'CAPAPROVER'],
                        },
                    },
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    index_no: true,
                    contract_expiry: true,
                    mobileNumber: true,
                    roles: true,
                    status: true,
                    account_type:true,
                    userLogs: {
                        select: {
                            created_at: true,
                        },
                        orderBy: {
                            created_at: 'desc',
                        },
                        take: 1,
                    },
                    agency:{
                        select:{
                            name:true
                        }
                    }
                },
            });
    
            // Format the users' data
            const formattedUsers = users.map(user => ({
                id: user.id,
                username: user.username,
                email: user.email,
                index_no: `${user.index_no}`,
                contract_expiry: user.contract_expiry,
                mobileNumber: user.mobileNumber,
                agency: user.agency?.name,
                status: user.status,
                account_type:user.account_type,
                lastActivity: user.userLogs.length > 0 
                    ? user.userLogs[0].created_at 
                    : 'No activity recorded',
            }));

            const active_users = formattedUsers.filter((user) => user.status === 'ACTIVE');
            const inactive_users = formattedUsers.filter((user) => user.status !== 'ACTIVE');
            
            let near_contract_expiry = formattedUsers.filter(
                (user) =>
                    user.contract_expiry &&
                    new Date(user.contract_expiry) > beginningOfNextMonth &&
                    new Date(user.contract_expiry) <= endOfNextMonth
                );
    
            return { 
                    people:formattedUsers, 
                    active_users: active_users.length, 
                    inactive_users:inactive_users.length,
                    nearing_expiry:near_contract_expiry.length,
                };
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readAgencyAdmins(req, res) {
        try {
            const { id } = req.body;
    
            // Recursive function to get all sub-agency IDs
            const getAllSubAgencyIds = async (agencyId) => {
                let subAgencyIds = [agencyId];
    
                const subAgencies = await req.prisma.agency.findMany({
                    where: {
                        parentAgencyId: agencyId,
                    },
                    select: {
                        id: true,
                    },
                });
    
                for (const subAgency of subAgencies) {
                    const nestedSubAgencyIds = await getAllSubAgencyIds(subAgency.id);
                    subAgencyIds = [...subAgencyIds, ...nestedSubAgencyIds];
                }
    
                return subAgencyIds;
            };
    
            // Fetch all related agency IDs (including nested)
            const agencyIds = await getAllSubAgencyIds(id);
    
            // Fetch users from all related agencies
            const users = await req.prisma.user.findMany({
                where: {
                    agencyId: {
                        in: agencyIds,
                    },
                        NOT: {
                            roles: {
                            in: ['PASSENGER'],
                            },
                        },
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    index_no: true,
                    contract_expiry: true,
                    mobileNumber: true,
                    roles: true,
                    status: true,
                    account_type:true,
                    userLogs: {
                        select: {
                            created_at: true,
                        },
                        orderBy: {
                            created_at: 'desc',
                        },
                        take: 1,
                    },
                    agency:{
                        select:{
                            name:true
                        }
                    }
                },
            });

            console.log("users:", users)
    
            // Format the users' data
            const formattedUsers = users.map(user => ({
                id: user.id,
                username: user.username,
                index_no: `${user.index_no}`,
                email: user.email,
                role: user.roles === "CAPAPROVER" ? "Approver" : "Admin",
                contract_expiry: user.contract_expiry,
                mobileNumber: user.mobileNumber,
                agency: user.agency?.name,
                status: user.status,
                account_type: user.account_type,
                lastActivity: user.userLogs.length > 0 
                    ? user.userLogs[0].created_at 
                    : 'No activity recorded',
            }));
    
            return formattedUsers;
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readAgencyTariffs(req, res) {
        try {
            const { id } = req.body;  

            // Fetch users from all related agencies
            const tariffs = await req.prisma.Tariffs.findMany({
                where: {
                    agency_id: id
                },
                select: {
                    id: true,
                    vehicle_capacity: true,
                    charge_per_km: true,
                    created_at: true,
                    fuel_chart:{
                        select:{
                            lower_limit:true,
                            upper_limit:true,
                            is_active:true,
                        }
                    }
                },
            });
    
            // Format the users' data
            const formattedTariffs = tariffs.map(tarrif => ({
                id: tarrif.id,
                vehicle_capacity: tarrif.vehicle_capacity,
                charge_per_km: tarrif.charge_per_km,
                fuel_cost: tarrif.fuel_chart?.lower_limit + " - " + tarrif.fuel_chart?.upper_limit,
                created_at: tarrif.created_at,
            }));
    
            return formattedTariffs;
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readAgencyTariff(req, res){
        try {
            const { id } = req.body;  

            // Fetch users from all related agencies
            const tariff = await req.prisma.Tariffs.findUnique({
                where: {
                    id: id
                },
                select: {
                    id: true,
                    vehicle_capacity: true,
                    charge_per_km: true,
                    created_at: true,
                    fuel_chart:{
                        select:{
                            id:true,
                            lower_limit:true,
                            upper_limit:true,
                            is_active:true,
                        }
                    }
                },
            });

            // Format the tariff data
            const formattedTariff = {
                vehicle_capacity: tariff.vehicle_capacity,
                charge_per_km: tariff.charge_per_km,
                fuel_cost: tariff.fuel_chart?.lower_limit + " - " + tariff.fuel_chart?.upper_limit,
                chart_id: tariff.fuel_chart?.id
            };
    
            return formattedTariff;
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateAgencyTariff(req, res){
        try {
            const { id, vehicle_capacity, charge_per_km, fuel_cost } = req.body;  

            const fetchAgency = await req.prisma.tariffs.findUnique({
                where: { id: id },
            });            
            if(fetchAgency){
                await req.prisma.tariffs.update({
                    where: { id },
                    data: { vehicle_capacity, charge_per_km, chart_id:fuel_cost }
                });    
                res.status(200).send({ details: 'Request successful' });
            }else{
                SentryErrorLogging(fetchAgency);
                res.status(404).send({ details: 'Tariff not found.'});
            }
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async deleteAgencyTariff(req, res){
        try {
            const { id } = req.params;  

            const fetchAgency = await req.prisma.tariffs.findUnique({
                where: { id: id },
            });            
            if(fetchAgency){
                await req.prisma.tariffs.delete({
                    where: { id }
                });    
                res.status(200).send({ details: 'Request successful' });
            }else{
                SentryErrorLogging(fetchAgency);
                res.status(404).send({ details: 'Tariff not found.'});
            }
        } catch (error) {
            SentryErrorLogging(error);
            console.error("Error: ", error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readAgencyBookings(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 1000;
            const skip = (page - 1) * limit;
            const now = new Date();
            const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
            // Accept agencyId from body or query for flexibility
            const agencyId = req.body.id || req.query.agencyId;

            // 1. Get all agencies (id, parentAgencyId) in one query
            const allAgencies = await req.prisma.agency.findMany({
                select: { id: true, parentAgencyId: true }
            });

            // 2. Build a set of all descendant agency IDs
            function getDescendantAgencyIds(rootId) {
                const ids = new Set([rootId]);
                let added = true;
                while (added) {
                    added = false;
                    for (const agency of allAgencies) {
                        if (agency.parentAgencyId && ids.has(agency.parentAgencyId) && !ids.has(agency.id)) {
                            ids.add(agency.id);
                            added = true;
                        }
                    }
                }
                return Array.from(ids);
            }
            const agencyIds = getDescendantAgencyIds(agencyId);

            // 3. Fetch bookings directly, filtered by agencyIds (via user)
            const bookings = await req.prisma.bookings.findMany({
                where: {
                    user: { agencyId: { in: agencyIds } },
                    trip_date: {
                        gte: twentyFourHoursAgo,
                        lte: now
                    }
                },
                orderBy: {
                    trip_date: 'desc'
                },
                select: {
                    id: true,
                    created_at: true,
                    status: true,
                    trip_date: true,
                    session: true,
                    code: true,
                    user: {
                        select: {
                            username: true,
                            email: true,
                            agency: { select: { name: true } }
                        }
                    },
                    route: {
                        select: {
                            route_code: true,
                            start_point: true,
                            end_point: true,
                            stages: {
                                select: {
                                    name: true,
                                    distance_from_source: true
                                }
                            }
                        }
                    },
                    stage: {
                        select: { name: true, coordinates: true }
                    },
                    trip_connections: {
                        select: {
                            trip: {
                                select: {
                                    trip_code: true,
                                    trip_leg: true,
                                    trip_date: true
                                }
                            },
                            dispatch: {
                                select: {
                                    dispatch_code: true,
                                    driver: { select: { username: true } },
                                    vehicle: { select: { make: true, model: true } }
                                }
                            }
                        }
                    }
                },
                skip,
                take: limit
            });

            // 4. Structure the data as before (no stats, no metrics)
            const processed_bookings = bookings.map((booking) => {
                const tripConn = booking.trip_connections?.[0];
                return {
                    passengerName: booking.user?.username,
                    passengerEmail: booking.user?.email,
                    bookingDate: booking.created_at,
                    agency: booking.user?.agency?.name || '--',
                    bookingId: booking.id,
                    id: booking.id,
                    status: booking.status,
                    tripDate: booking.trip_date || '--',
                    leg: booking.session || '--',
                    booking_id: booking.code || '--',
                    routeCode: booking.route?.route_code || '--',
                    startPoint: booking.route?.start_point || '--',
                    endPoint: booking.route?.end_point || '--',
                    stages: booking.route?.stages?.map((stage) => ({
                        name: stage.name,
                        distanceFromSource: stage.distance_from_source,
                    })),
                    currentStage: booking.stage?.name || '--',
                    dispatchCode: tripConn?.dispatch?.dispatch_code || '--',
                    driver: tripConn?.dispatch?.driver?.username || '--',
                    vehicle: tripConn?.dispatch?.vehicle
                        ? `${tripConn.dispatch.vehicle.make} ${tripConn.dispatch.vehicle.model}`
                        : '--',
                }
            });

            return res.send({ bookings: processed_bookings });
        } catch (error) {
            console.error('Error fetching agency bookings:', error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
    async readAgencyTrips(req, res) {
        try {
            const { agencyId } = req.body;
    
            // Fetch trips based on bookings of users with the specified agencyId and role 'PASSENGER'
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
    async createAgencyUser(req, res){
        try {
            const request_object = req.body;
            const { error } = createAgencyUserSchema.validate(request_object);
            if (error) {
                console.log("error creating",error);
                return res.status(403).send({ details: 'Check payload data and try again' });
            }           

            const agency = await req.prisma.agency.findFirst({
                where: {
                    id: request_object.agencyId
                }
            });

            const mailUser = await req.prisma.user.findFirst({
                where: { email: request_object.email }
            });

            const agencyUser = await req.prisma.user.findFirst({
                where:{AND: [ 
                    { agencyId: request_object.agencyId },
                    { email: request_object.email },
                ]}
            });
            if (mailUser) {
                return res.status(400).send({ details: 'User with similar email exists.' });
            };

            if (agencyUser) {
                return res.status(400).send({ details: 'Similar user exists.' });
            };

            const password = generateRandomString(7);
            const hashedPassword = await hashPassword(password);
            let second_email = request_object.email.replace(/@/, '+@');

            

            await req.prisma.user.create({
                data: {
                    email: second_email,
                    username: request_object.username,
                    mobileNumber: request_object.mobileNumber,
                    password: hashedPassword.hash,
                    roles: request_object.role,
                    index_no: request_object.index_no || null,
                    agencyId : request_object.agencyId,
                    is2FAEnabled: true
                }
            });

            await req.prisma.user.create({
                data: {
                    email: request_object.email,
                    username: request_object.username,
                    mobileNumber: request_object.mobileNumber,
                    password: hashedPassword.hash,
                    roles: 'PASSENGER',
                    index_no: request_object.index_no || null,
                    agencyId : request_object.agencyId,
                    is2FAEnabled: true
                }
            });

            await req.prisma.userLogs.create({ 
                data: { 
                     user:{
                        connect:{
                            id:req.user.id
                        }
                    },
                    action: 'Organisation user Account Created' 
                }
            });

            const mailTemplate = registerAgencyOrganisationUserEmail(request_object.username, second_email, agency.name, request_object.index_no, password);

            await queueMail(req.prisma, 'Organisation user Account Created', second_email, mailTemplate);


            res.status(201).send({ details: 'Organisation user Account Created' });
        } catch (error) {
            console.log("error creating",error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async createAgencyDepartment(req, res){
        try {
            const request_object = req.body;
            const { error } = createAgencyDepartmentSchema.validate(request_object);
            if (error) {
                return res.status(403).send({ details: 'Check payload data and try again' });
            }    
            
            const organisation = await req.prisma.Agency.findUnique({
                where: {
                    id: request_object.agencyId
                }
            });

            const createDepartment = await req.prisma.department.findFirst({
                where: {
                    AND: [
                        { agencyId: request_object.agencyId },
                        { name: request_object.name }
                    ]
                }
            });

            if (createDepartment) {
                return res.status(400).send({ details: 'A similar department exists.' });
            };

            if (!organisation) {
                return res.status(400).send({ details: 'Ensure organization exists.' });
            };


            await req.prisma.Department.create({
                data: {...request_object}
            });

            console.log("req.user.id", req.user.id);

            await req.prisma.userLogs.create({ 
                data: { 
                    user: {
                        connect:{
                            id: req.user.id
                        }
                    },
                    action: `Created  department ${request_object.name} for organization - ${organisation.name}` 
                }
            });
            res.status(201).send({ details: 'Department Created' });
        } catch (error) {
            console.log(error)
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async readAgencyDepartments(req, res) {
        try {
            const { agencyId } = req.body;
    
            const departments = await req.prisma.Agency.findMany({
                where: {
                    parentAgency: agencyId
                },
                include: {
                    users: true
                }
            });
    
            const result = departments.map(department => ({
                id: department.id,
                name: department.name,
                staff_count: department.users.length, // Count of users in each department
                created_at: department.created_at,
                updated_at: department.updated_at,
            }));
    
            res.status(200).send(result);
        } catch (error) {
            console.log(error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    

    async readNestedOrganisations(req, res) {
        try {
            const { agencyId } = req.body;
    
            const agencies = await req.prisma.agency.findMany({
                where: {
                    parentAgencyId: agencyId,
                },
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    subAgencies: {
                        select: { id: true }
                    },
                    users: {
                        select: { id: true }
                    }
                }
            });
    
            const result = agencies.map(agency => ({
                id: agency.id,
                name: agency.name,
                parentAgencyId:agency.parentAgencyId,
                staffcount: agency.users.length,
                date_created: agency.created_at,
                is_active: agency.status ? 'ACTIVE' : 'INACTIVE',
                route_type: agency.route_type
            }));
    
    
            return { result };
        } catch (error) {
            console.log(error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }
    
}

module.exports = { AgencyHandler };

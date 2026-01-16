const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const {
    createChargeSchema,
    editChargeSchema,
    createChargeChartSchema,
    updateChargeChartSchema
} = require('../../schema/finances');

function isEmpty(obj) {
    return Object.keys(obj).length === 0;
}

class FinanceManagementHandler {
    
    async createCharge(req, res) {
        try{
            const { error } = createChargeSchema.validate(req.body);
            if (error) return res.status(400).send({ details: error.details[0].message });
            
            const {  charge_per_km, vehicle_capacity,chart_id, agency_id  } = req.body;
            await req.prisma.Tariffs.create({
                data: {
                    vehicle_capacity,
                    charge_per_km,
                    fuel_chart:{
                        connect:{
                            id:chart_id
                        }
                    },agency:{
                        connect:{
                            id:agency_id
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
                    action: `Created new tariff`
                }
            });
            res.status(200).send({ details: 'Tariff created successfully' })
        } catch (e) {
            console.log("error:", e)
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async createChargeChart(req, res) {
        try {
            const { error } = createChargeChartSchema.validate(req.body);
            if (error) return res.status(400).send({ details: error.details[0].message });
    
            const { lower_limit, upper_limit } = req.body;
    
            await req.prisma.FuelChart.create({
                data: {
                    is_active: false,
                    lower_limit,
                    upper_limit
                }
            });
    
            res.status(200).send({ details: 'Charge created successfully' });
        } catch (e) {
            console.log("error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }  
    
    async setActiveCharge(req, res) {
        try {
            const { error } = updateChargeChartSchema.validate(req.body);
            if (error) return res.status(400).send({ details: error.details[0].message });
    
            const { id } = req.body;

            const active_charge = await req.prisma.FuelChart.findMany({
                where: { is_active: true }
            });

            if(active_charge.length ) {
                await req.prisma.FuelChart.update({
                    where: { id: active_charge[0].id },
                    data: {
                        is_active: false
                    }
                });
                await req.prisma.ActivePeriod.update({
                    where: { chart_id: active_charge[0].id },
                    data: {
                        end_date: new Date(),
                        updated_at: new Date(),
                    }
                });
            }
    
            await req.prisma.$transaction(async (prisma) => {
                await prisma.FuelChart.update({
                where: { id },
                data: { is_active: true },
                });
            
                await prisma.ActivePeriod.create({
                data: {
                    start_date: new Date(),
                    chart_id: id,
                },
                });
            });              
    
            res.status(200).send({ details: 'Modification successfully' });
        } catch (e) {
            console.log("error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }


    
    async deleteChargeChart(req, res) {
        try {
            const { error } = updateChargeChartSchema.validate(req.body);
            if (error) return res.status(400).send({ details: error.details[0].message });
    
            const { id } = req.body;
    
            const activeRecord = await req.prisma.FuelChart.findMany({
                where: { id: id }
            });
    
            await req.prisma.Charges.update({
                where: { id },
                data: {
                    type,
                    amount
                }
            });
    
            return { details: 'Charge deleted successfully' };
        } catch (e) {
            console.log("error:", e);
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async updateCharge(req, res) {
        const { error } = editChargeSchema.validate(req.body);
        if (error) return res.status(400).send({ details: error.details[0].message });

        try {
            const { id, lower_limit, upper_limit, is_active } = req.body;
            await req.prisma.FuelChart.update({
                where: { id },
                data: {
                    lower_limit,
                    upper_limit,
                    is_active
                }
            });
            return { message: 'Charge updated successfully' };
        } catch (e) {
            SentryErrorLogging(e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchCharges(req, res) {
        try {
            const charges = await req.prisma.Charges.findMany({
                orderBy: { created_at: 'desc' },
                take: 1000,
                include: {
                    fuel_chart: true, 
                },
            });
    
            const mappedCharges = charges.map(charge => ({
                vehicle_capacity: charge.vehicle_capacity,
                charge_per_km: charge.charge_per_km,
                fuel_cost: charge.fuel_chart ? charge.fuel_chart.fuel_cost : null, 
                is_active: charge.fuel_chart ? 'Active' : 'Inactive',
                created_at: charge.created_at,
                updated_at: charge.updated_at,
            }));
    
            return { charges: mappedCharges };
        } catch (e) {
            SentryErrorLogging(e);
            console.log('error: ', e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    } 
    
    async fetchCharge(req, res){
        try {
            const { id } = req.params;
            if(!id) return res.status(400).send({ details: 'Ensure you pass the charge id' });
            const charge = await req.prisma.FuelChart.findUnique({
                where: { id: id },
                select:{
                    lower_limit:true,
                    upper_limit:true,
                    is_active:true,
                    created_at:true,
                    activity_period:true                 
                }              
            });    
            return charge ;
        } catch (e) {
            SentryErrorLogging(e);
            console.log('error: ', e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchPassengerBillingData(req, res) {
        try {
            const bookingsData = await req.prisma.bookings.findMany({
                where:{
                    cost: {
                        not: null
                    },
                },
                select:{
                route:{
                    select:{
                        start_point:true,
                        end_point:true
                    }
                },
                stage:{
                    select:{
                        name:true,
                        distance_from_source: true
                    }
                },
                tripBookings:{
                    select:{
                        status:true,
                        leg:true,
                    }
                },
                user: {
                    select: {
                        id:true,
                        username:true,
                        mobileNumber:true,
                        agency:{
                            select:{
                                name:true
                            }
                        },
                        roles:true,  
                    }
                                      
                },
                trip_cost:true,
                distance_traveled:true,
                completion_Status:true,
                trip_date: true,
                trip_type:true
               },
               orderBy:{
                trip_date:'desc'
               }
            });

            return {bookingsData};
        } catch (error) {
            SentryErrorLogging(error);
            console.error('Failed to fetch billing card data', error);
            return res.status(500).send('Error fetching billing card data');
        }
    }
    
    // async fetchOrganizationInvoiceData(req, res) {
    //     try {
    //         // Fetch the necessary data from your database using Prisma
    //         const organizationsData = await req.prisma.agency.findMany({
    //             select: {
    //                 name: true,
    //                 agencyType: true, // Assuming 'type' is available in the organization model
    //                 users: {
    //                     select: {
    //                         _count: true, // To get the staff count
    //                     },
    //                 },
    //                 bookings: {
    //                     select: {
    //                         trip: {
    //                             select: {
    //                                 calculated_trip_length: true,
    //                                 amount: true,
    //                             },
    //                         },
    //                     },
    //                 },
    //             },
    //         });
    
    //         // Format the data into the required structure
    //         const invoiceData = organizationsData.map(org => {
    //             // Calculate aggregate distance, total amount, and total bookings
    //             const totalDistance = org.bookings.reduce((sum, booking) => {
    //                 return sum + (booking.trip?.calculated_trip_length || 0);
    //             }, 0);
    
    //             const totalAmount = org.bookings.reduce((sum, booking) => {
    //                 return sum + (booking.trip?.amount || 0);
    //             }, 0);
    
    //             const totalBookings = org.bookings.length;
    //             const staffCount = org.users._count;
    
    //             return {
    //                 name: org.name,
    //                 type: org.agencyType,
    //                 bookingBreakdown: {
    //                     "Aggregate Distance Traveled(km)": totalDistance.toFixed(2),
    //                     "Total Amount Billable (Ksh)": totalAmount.toFixed(2),
    //                     "Bookings": totalBookings,
    //                     "Staff Count": staffCount || 0,
    //                 },
    //             };
    //         });
    
    //         // Return the formatted data
    //         return { invoiceData };
    //     } catch (error) {
    //         SentryErrorLogging(error);
    //         console.error('Failed to fetch organization invoice data', error);
    //         return res.status(500).send('Error fetching organization invoice data');
    //     }
    // }
    
    
    async fetchChargesChart(req, res) {
        try {
            const charges = await req.prisma.FuelChart.findMany({
                orderBy: { created_at: 'desc' },
                take: 1000
            });

            const processed_charges = charges.map(charge => ({
                id:charge.id,
                fuel_charge: `${charge.lower_limit} - ${ charge.upper_limit}` ,
                is_active: charge.is_active,
                created_at: charge.created_at,
                updated_at: charge.updated_at,
            }));
            return { charges:processed_charges };
        } catch (e) {
            SentryErrorLogging(e);
            console.log('error: ', e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

}

module.exports = {
    FinanceManagementHandler
};

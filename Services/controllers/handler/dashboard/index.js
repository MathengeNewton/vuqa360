const { SentryErrorLogging } = require('../../../utils/exceptionHandler');
const calculatePercentageChange = (current, previous) => {
    if (previous === 0) return current === 0 ? 0 : 100;
    return ((current - previous) / previous) * 100;
};
const { Op } = require('sequelize');
const moment = require('moment');

const today = new Date();   

class DashData {
    
    fetchSuperAdminDashboardData = async (req, res) => {
        try {
            const tripsToday = await this.fetchTripsToday(req);
            const tripsYesterday = await this.fetchTripsYesterday(req);
            const tripsLastWeek = await this.fetchTripsForCurrentAndLastWeek(req);
            const tripsThisMonth = await this.fetchTripsForCurrentAndLastMonth(req);
            const bookingsToday = await this.fetchBookingsToday(req);
            const bookingsYesterday = await this.fetchBookingsYesterday(req);
            const bookingsLastWeek = await this.fetchBookingsForCurrentAndLastWeek(req);
            const bookingsThisMonth = await this.fetchBookingsForCurrentAndLastMonth(req);
            const driversCount = await this.fetchDriversCount(req);
            const bookingStatistics = await this.fetchBookingStatistics(req);
            const vehiclesCount = await this.fetchVehicleCount(req);
            const passengersCount = await this.fetchPassengersCount(req);
            const driverReports = await this.fetchDriverReports(req);
            const routesCount = await this.fetchRoutesCount(req);
            
            // Fetch monthly bookings data for the last year
            const bookingsLastYear = await this.fetchMonthlyBookingsLastYear(req);

            res.status(200).send({
                tripsToday,
                tripsYesterday,
                tripsLastWeek,
                tripsThisMonth,
                bookingsToday,
                bookingsYesterday,
                bookingsLastWeek,
                bookingsThisMonth,
                bookingStatistics,
                driversCount,
                vehiclesCount,
                passengersCount,
                driverReports,
                bookingsLastYear,
                routesCount
            });
        } catch (error) {
            console.error("Pressure is getting worsa", error);
            SentryErrorLogging(error);
            res.status(500).send({ details: 'Error fetching dashboard data' });
        }
    }

    fetchMonthlyBookingsLastYear = async (req) => {
        try {
          // Get the date range for the last year
          const today = moment().startOf('month').toDate();
          const oneYearAgo = moment().subtract(1, 'year').startOf('month').toDate();
      
          // Fetch all bookings data within the last year
          const bookingsData = await req.prisma.bookings.findMany({
            where: {
              trip_date: {
                gte: oneYearAgo,
                lte: today
              }
            }
          });
      
          // Define the months for the last year
          const months = Array.from({ length: 12 }, (_, i) =>
            moment().subtract(11 - i, 'months').format('MMM')
          );
      
          // Create a map with month names as keys and bookings as values
          const bookingsMap = bookingsData.reduce((acc, item) => {
            const month = moment(item.trip_date).format('MMM');
            acc[month] = (acc[month] || 0) + 1;
            return acc;
          }, {});
      
          // Ensure all months are covered, defaulting to 0 where there's no data
          const formattedBookings = months.map((month) => ({
            month,
            bookings: bookingsMap[month] || 0,
          }));
      
          return formattedBookings;
        } catch (error) {
          SentryErrorLogging(error);
          console.error('Failed to fetch monthly bookings', error);
          throw new Error('Error fetching monthly bookings');
        }
    };
    
    fetchTripsToday = async (req) => {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
    
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
    
        const tripsToday = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: todayStart,
                    lte: todayEnd
                }
            }
        });
    
        return tripsToday;
    };

    fetchTripsYesterday = async (req) => {
        // Calculate yesterday's start and end times
        const yesterdayStart = new Date();
        yesterdayStart.setDate(yesterdayStart.getDate() - 1);
        yesterdayStart.setHours(0, 0, 0, 0);
        
        const yesterdayEnd = new Date();
        yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
        yesterdayEnd.setHours(23, 59, 59, 999);
    
        // Calculate the start and end times for the same weekday last week
        const lastWeekStart = new Date();
        lastWeekStart.setDate(lastWeekStart.getDate() - 7);
        lastWeekStart.setHours(0, 0, 0, 0);
    
        const lastWeekEnd = new Date();
        lastWeekEnd.setDate(lastWeekEnd.getDate() - 7);
        lastWeekEnd.setHours(23, 59, 59, 999);
    
        // Query for trips on yesterday's date
        const tripsYesterday = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: yesterdayStart,
                    lte: yesterdayEnd
                }
            }
        });
    
        // Query for trips on the same weekday last week
        const tripsLastWeek = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: lastWeekStart,
                    lte: lastWeekEnd
                }
            }
        });
    
        return {
            tripsYesterday,
            tripsLastWeek
        };
    };
    

    fetchTripsForCurrentAndLastWeek = async (req) => {
        const today = new Date();
        
        // Calculate the start and end of the current week (Sunday to Saturday)
        const currentWeekStart = new Date(today.setDate(today.getDate() - today.getDay()));
        currentWeekStart.setHours(0, 0, 0, 0);
        
        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
        currentWeekEnd.setHours(23, 59, 59, 999);
    
        // Calculate the start and end of the previous week (Sunday to Saturday)
        const lastWeekStart = new Date(currentWeekStart);
        lastWeekStart.setDate(currentWeekStart.getDate() - 7);
        lastWeekStart.setHours(0, 0, 0, 0);
        
        const lastWeekEnd = new Date(currentWeekEnd);
        lastWeekEnd.setDate(currentWeekEnd.getDate() - 7);
        lastWeekEnd.setHours(23, 59, 59, 999);
    
        // Query for trips in the current week
        const tripsCurrentWeek = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: currentWeekStart,
                    lte: currentWeekEnd
                }
            }
        });
    
        // Query for trips in the previous week
        const tripsLastWeek = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: lastWeekStart,
                    lte: lastWeekEnd
                }
            }
        });
    
        return {
            tripsCurrentWeek,
            tripsLastWeek
        };
    };
    

    fetchTripsForCurrentAndLastMonth = async (req) => {    
        const today = new Date();   
        // Calculate the start and end of the current month
        const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        currentMonthEnd.setHours(23, 59, 59, 999);
    
        // Calculate the start and end of the previous month
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        lastMonthEnd.setHours(23, 59, 59, 999);
    
        // Query for trips in the current month
        const tripsCurrentMonth = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: currentMonthStart,
                    lte: currentMonthEnd
                }
            }
        });
    
        // Query for trips in the previous month
        const tripsLastMonth = await req.prisma.trip.count({
            where: {
                trip_date: {
                    gte: lastMonthStart,
                    lte: lastMonthEnd
                }
            }
        });
    
        return {
            tripsCurrentMonth,
            tripsLastMonth
        };
    };

    async fetchEarningsPerYear(req) {
        try {
            const simulatedEarnings = [];
            for (let month = 1; month <= 12; month++) {
                const earnings = Math.floor(Math.random() * 10000) + 5000;
                simulatedEarnings.push({ month, earnings });
            }

            return simulatedEarnings.length ? simulatedEarnings : [{ month: 0, earnings: 0 }];
        } catch (e) {
            SentryErrorLogging(e);
            return [{ month: 0, earnings: 0 }];
        }
    }

  
    async fetchDriverReports(req) {
        try {
            const movementOfKilometers = {
                currentMonth: 5000,
                previousMonth: 4800
            };

            const topSixDrivers = [
                { name: 'Driver 1', completionPercentage: 90 },
                { name: 'Driver 2', completionPercentage: 85 },
                { name: 'Driver 3', completionPercentage: 80 },
                { name: 'Driver 4', completionPercentage: 75 },
                { name: 'Driver 5', completionPercentage: 70 },
                { name: 'Driver 6', completionPercentage: 65 }
            ];

            return {
                movementOfKilometers,
                topSixDrivers: topSixDrivers.length ? topSixDrivers : [{ name: 'N/A', completionPercentage: 0 }]
            };
        } catch (e) {
            SentryErrorLogging(e);
            return {
                movementOfKilometers: { currentMonth: 0, previousMonth: 0 },
                topSixDrivers: [{ name: 'N/A', completionPercentage: 0 }]
            };
        }
    }

   async fetchNonSuperAdminUsers(req, res) {
        try {
            const users = await req.prisma.User.findMany({
                where: {
                    roles: {
                        in: ['ADMIN', 'DISPATCH', 'ACCOUNTS', 'SUPERADMIN']
                    }
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    mobileNumber: true,
                    agencyId: true,
                    roles: true,
                    status: true,
                    userLogs: {
                        select: {
                            created_at: true
                        },
                        orderBy: {
                            created_at: 'desc'
                        },
                        take: 1
                    },
                    created_at: true
                }
            });

            // Compute statistics
            const totalUsers = users.length;
            const TotalAdmins = users.filter(user => user.roles === 'ADMIN').length;
            const TotalDispatch = users.filter(user => user.roles === 'DISPATCH').length;
            const TotalAccounts = users.filter(user => user.roles === 'ACCOUNTS').length;

            const userData = users.map(user => {
                return {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    mobileNumber: user.mobileNumber,
                    role: user.roles,
                    status: user.status,
                    lastActivity: user.userLogs.length > 0 ? user.userLogs[0].created_at : null,
                };
            });

            const statistics = {
                totalUsers,
                TotalAdmins,
                TotalDispatch,
                TotalAccounts
            };

            res.status(200).send({ users: userData, statistics:statistics });
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error:", e);
            res.status(500).send({ details: 'Service currently unavailable' });
        }
    }

    async fetchDriversCount(req) {
        try {
            const count = await req.prisma.User.count({
                where:{
                    roles:'DRIVER'
                }
            });
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching users count:", e);
            throw new Error('Service currently unavailable');
        }
    }

    async fetchPassengersCount(req) {
        try {
            const count = await req.prisma.User.count({
                where:{
                    roles:'PASSENGER'
                }
            });
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching users count:", e);
            throw new Error('Service currently unavailable');
        }
    }

    async fetchVehicleCount(req) {
        try {
            const count = await req.prisma.Vehicle.count({
                where:{
                    status:'ACTIVE'
                }
            });
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching users count:", e);
            throw new Error('Service currently unavailable');
        }
    }

    async fetchOrganisationsCount(req) {
        try {
            const count = await req.prisma.Agency.count();
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching organisations count:", e);
            throw new Error('Service currently unavailable');
        }
    }

    async fetchVehiclesCount(req) {
        try {
            const count = await req.prisma.Vehicle.count();
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching vehicles count:", e);
            throw new Error('Service currently unavailable');
        }
    }

    async fetchRoutesCount(req) {
        try {
            const count = await req.prisma.Route.count(
            //     {
            //     where:{
            //         status:'ACTIVE'
            //     }
            // }
            );
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error("Error fetching routes count:", e);
            throw new Error('Service currently unavailable');
        }
    }
    
    async fetchCountForCurrentWeek(req, model) {
        try {
            const currentDate = new Date();
            const startOfWeek = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
            const count = await req.prisma[model].count({
                where: {
                    created_at: {
                        gte: startOfWeek,
                    },
                },
            });
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error(`Error fetching current week count for ${model}:`, e);
            throw new Error('Service currently unavailable');
        }
    }
    
    async fetchCountForPreviousWeek(req, model) {
        try {
            const currentDate = new Date();
            const startOfWeek = new Date(currentDate.setDate(currentDate.getDate() - currentDate.getDay()));
            const startOfPreviousWeek = new Date(startOfWeek);
            startOfPreviousWeek.setDate(startOfPreviousWeek.getDate() - 7);
            const count = await req.prisma[model].count({
                where: {
                    created_at: {
                        gte: startOfPreviousWeek,
                        lt: startOfWeek,
                    },
                },
            });
            return count;
        } catch (e) {
            SentryErrorLogging(e);
            console.error(`Error fetching previous week count for ${model}:`, e);
            throw new Error('Service currently unavailable');
        }
    }    

    //Bookings stats:
    fetchBookingsToday = async (req) => {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
    
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
    
        const bookingsToday = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: todayStart,
                    lte: todayEnd
                }
            }
        });
    
        return bookingsToday;
    };
    
    fetchBookingsYesterday = async (req) => {
        const yesterdayStart = new Date();
        yesterdayStart.setDate(yesterdayStart.getDate() - 1);
        yesterdayStart.setHours(0, 0, 0, 0);
    
        const yesterdayEnd = new Date();
        yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
        yesterdayEnd.setHours(23, 59, 59, 999);
    
        const lastWeekStart = new Date(yesterdayStart);
        lastWeekStart.setDate(lastWeekStart.getDate() - 7);
        lastWeekStart.setHours(0, 0, 0, 0);
    
        const lastWeekEnd = new Date(yesterdayEnd);
        lastWeekEnd.setDate(lastWeekEnd.getDate() - 7);
        lastWeekEnd.setHours(23, 59, 59, 999);
    
        const bookingsYesterday = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: yesterdayStart,
                    lte: yesterdayEnd
                }
            }
        });
    
        const bookingsLastWeek = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: lastWeekStart,
                    lte: lastWeekEnd
                }
            }
        });
    
        return {
            bookingsYesterday,
            bookingsLastWeek
        };
    };
    
    fetchBookingsForCurrentAndLastWeek = async (req) => {
        const today = new Date();
    
        const currentWeekStart = new Date(today.setDate(today.getDate() - today.getDay()));
        currentWeekStart.setHours(0, 0, 0, 0);
    
        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
        currentWeekEnd.setHours(23, 59, 59, 999);
    
        const lastWeekStart = new Date(currentWeekStart);
        lastWeekStart.setDate(currentWeekStart.getDate() - 7);
        lastWeekStart.setHours(0, 0, 0, 0);
    
        const lastWeekEnd = new Date(currentWeekEnd);
        lastWeekEnd.setDate(currentWeekEnd.getDate() - 7);
        lastWeekEnd.setHours(23, 59, 59, 999);
    
        const bookingsCurrentWeek = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: currentWeekStart,
                    lte: currentWeekEnd
                }
            }
        });
    
        const bookingsLastWeek = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: lastWeekStart,
                    lte: lastWeekEnd
                }
            }
        });
    
        return {
            bookingsCurrentWeek,
            bookingsLastWeek
        };
    };
    
    fetchBookingsForCurrentAndLastMonth = async (req) => {
        const today = new Date();
    
        const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const currentMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        currentMonthEnd.setHours(23, 59, 59, 999);
    
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        lastMonthEnd.setHours(23, 59, 59, 999);
    
        const bookingsCurrentMonth = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: currentMonthStart,
                    lte: currentMonthEnd
                }
            }
        });
    
        const bookingsLastMonth = await req.prisma.bookings.count({
            where: {
                trip_date: {
                    gte: lastMonthStart,
                    lte: lastMonthEnd
                }
            }
        });
    
        return {
            bookingsCurrentMonth,
            bookingsLastMonth
        };
    };   
    
    fetchBookingStatistics = async (req) => {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
    
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
    
        const completedBookings = await req.prisma.bookings.count({
            where: {
                status: 'COMPLETED',
            }
        });

        const activeBookings = await req.prisma.bookings.count({
            where: {
                status: 'ONBOARD',
            }
        });

        const cancelledBookings = await req.prisma.bookings.count({
            where: {
                status: 'CANCELLED',
            }
        });
    
        return {
            completedBookings,
            activeBookings,
            cancelledBookings
        }
    };

}

module.exports = {
    DashData
};

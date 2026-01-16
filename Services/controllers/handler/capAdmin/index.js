const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class CapAdminDashboardHandler {

async getMetrics(request, reply) {
  const { agencyId } = request.query;
  console.log("[CapAdminDashboardHandler] getMetrics agencyId", agencyId);
  try {
    // 1. Find all department IDs (children of agencyId)
    const departments = await prisma.agency.findMany({
      where: { parentAgencyId: agencyId },
      select: { id: true }
    });
    // 2. Combine main agencyId and department IDs
    const agencyIds = [agencyId, ...departments.map(dep => dep.id)];

    // 3. Find all user IDs in these agencies
    const users = await prisma.user.findMany({
      where: {
        agencyId: { in: agencyIds },
        roles: 'PASSENGER'
      },
      select: { id: true }
    });
    const userIds = users.map(u => u.id);

    // 4. Get today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0,0,0,0);
    const endOfDay = new Date();
    endOfDay.setHours(23,59,59,999);

    // 5. Count bookings by status for today
    const [newBookings, completedBookings, noShowBookings, noCodeBookings] = await Promise.all([
      prisma.bookings.count({
        where: {
          userId: { in: userIds },
          created_at: { gte: startOfDay, lte: endOfDay }
        }
      }),
      prisma.bookings.count({
        where: {
          userId: { in: userIds },
          status: "COMPLETED",
          created_at: { gte: startOfDay, lte: endOfDay }
        }
      }),
      prisma.bookings.count({
        where: {
          userId: { in: userIds },
          status: "NO_SHOW",
          created_at: { gte: startOfDay, lte: endOfDay }
        }
      }),
      prisma.bookings.count({
        where: {
          userId: { in: userIds },
          status: "NO_BOOKING",
          created_at: { gte: startOfDay, lte: endOfDay }
        }
      }),
    ]);

    // 6. Other metrics (existing logic)
    const appUsers = await prisma.user.count({
      where: {
        agencyId: { in: agencyIds }
      }
    });

    const admins = await prisma.user.count({ where: { roles: { equals: 'CAPADMIN' } } });
    const approvers = await prisma.user.count({
      where: {
        agencyId: { in: agencyIds },
        roles: { equals: 'CAPAPROVER' }
      }
    });
    const departmentsCount = departments.length;

    // 7. Return metrics including bookings
    return reply.send({
      approvers,
      departments: departmentsCount,
      admins,
      appUsers,
      bookings: {
        newBookings,
        completedBookings,
        noShowBookings,
        noCodeBookings
      }
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: 'Server error', details: error.message });
  }
}

async getTripMetrics(request, reply) {
  const { agencyId } = request.query;
  try {
    // Find all department IDs (children of agencyId)
    const departments = await prisma.agency.findMany({
      where: { parentAgencyId: agencyId },
      select: { id: true }
    });
    // Combine main agencyId and department IDs
    const agencyIds = [agencyId, ...departments.map(dep => dep.id)];

    // Find all route IDs for these agencies
    const routes = await prisma.route.findMany({
      where: { agency_id: { in: agencyIds } },
      select: { id: true, route_type: true }
    });
    const routeIds = routes.map(r => r.id);
    const routeTypeMap = Object.fromEntries(routes.map(r => [r.id, r.route_type]));

    // Date helpers
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const sameDayLastWeek = new Date(yesterday);
    sameDayLastWeek.setDate(yesterday.getDate() - 7);

    // Week: Monday-Sunday
    const getMonday = (d) => {
      d = new Date(d);
      const day = d.getDay(), diff = d.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(d.setDate(diff));
    };
    const thisWeekStart = getMonday(today);
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(thisWeekStart.getDate() - 7);
    const thisWeekEnd = new Date(thisWeekStart);
    thisWeekEnd.setDate(thisWeekStart.getDate() + 6);
    const lastWeekEnd = new Date(lastWeekStart);
    lastWeekEnd.setDate(lastWeekStart.getDate() + 6);

    // Month
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

    // Helper: group trips by type & leg
    const groupTrips = (trips) => {
      const result = {};
      for (const trip of trips) {
        const type = routeTypeMap[trip.route_id] || 'REGULAR';
        const leg = trip.trip_leg;
        if (!result[type]) result[type] = {};
        if (!result[type][leg]) result[type][leg] = 0;
        result[type][leg]++;
      }
      return result;
    };

    // Query trips for each period
    const [
      tripsToday,
      tripsYesterday,
      tripsSameDayLastWeek,
      tripsThisWeek,
      tripsLastWeek,
      tripsThisMonth,
      tripsLastMonth
    ] = await Promise.all([
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: today, lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: yesterday, lt: today }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: sameDayLastWeek, lt: new Date(sameDayLastWeek.getTime() + 24 * 60 * 60 * 1000) }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: thisWeekStart, lte: thisWeekEnd }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: lastWeekStart, lte: lastWeekEnd }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: thisMonthStart, lte: today }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
      prisma.trip.findMany({
        where: {
          route_id: { in: routeIds },
          trip_date: { gte: lastMonthStart, lte: lastMonthEnd }
        },
        select: { id: true, route_id: true, trip_leg: true }
      }),
    ]);

    return reply.send({
      today: groupTrips(tripsToday),
      yesterday: {
        count: tripsYesterday.length,
        by_leg: groupTrips(tripsYesterday),
        last_week_same_day_count: tripsSameDayLastWeek.length
      },
      this_week: {
        count: tripsThisWeek.length,
        by_leg: groupTrips(tripsThisWeek),
        last_week_count: tripsLastWeek.length
      },
      this_month: {
        count: tripsThisMonth.length,
        by_leg: groupTrips(tripsThisMonth),
        last_month_count: tripsLastMonth.length
      }
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: 'Server error', details: error.message });
  }
}

async getRevenueByMonth(request, reply) {
  try {
    const { agencyId, year } = request.query;
    const targetYear = year ? parseInt(year) : (new Date()).getFullYear();

    // Find all department IDs (children of agencyId)
    const departments = await prisma.agency.findMany({
      where: { parentAgencyId: agencyId },
      select: { id: true }
    });
    const agencyIds = [agencyId, ...departments.map(dep => dep.id)];

    // Find all route IDs for these agencies
    const routes = await prisma.route.findMany({
      where: { agency_id: { in: agencyIds } },
      select: { id: true }
    });
    const routeIds = routes.map(r => r.id);

    // Get all bookings for these routes in the given year
    const bookings = await prisma.bookings.findMany({
      where: {
        route_id: { in: routeIds },
        trip_date: {
          gte: new Date(`${targetYear}-01-01T00:00:00.000Z`),
          lte: new Date(`${targetYear}-12-31T23:59:59.999Z`)
        }
      },
      select: {
        cost: true,
        trip_date: true
      }
    });

    // Helper to get week number in month (1-based)
    function getWeekOfMonth(date) {
      // date: JS Date object
      const d = new Date(date);
      const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
      // Get the day of week for the 1st (0=Sun, 1=Mon,...)
      const dayOfWeek = firstDay.getDay() === 0 ? 7 : firstDay.getDay(); // Make Sunday 7
      // Calculate offset from first Monday
      const offset = (8 - dayOfWeek) % 7;
      const firstMonday = new Date(firstDay);
      firstMonday.setDate(firstDay.getDate() + offset);
    
      if (d < firstMonday) return 1; // Before first Monday, still week 1
    
      // Calculate week number (1-based)
      return Math.floor((d - firstMonday) / (7 * 24 * 60 * 60 * 1000)) + 2;
    }

    // Prepare structure: { [monthIdx]: { total, weeks: { [weekIdx]: revenue } } }
    const revenueByMonth = Array(12).fill(0).map(() => ({
      revenue: 0,
      weeks: { week1: 0, week2: 0, week3: 0, week4: 0, week5: 0 }
    }));

    for (const booking of bookings) {
      if (!booking.trip_date) continue;
      const date = new Date(booking.trip_date);
      const month = date.getMonth(); // 0-11
      const week = getWeekOfMonth(date);
      const cost = booking.cost || 0;
      revenueByMonth[month].revenue += cost;
      if (week >= 1 && week <= 5) {
        revenueByMonth[month].weeks[`week${week}`] += cost;
      }
    }

    // Format result
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const result = revenueByMonth.map((data, idx) => ({
      month: `${monthNames[idx]} ${targetYear}`,
      revenue: Math.round(data.revenue),
      weeks: {
        week1: Math.round(data.weeks.week1),
        week2: Math.round(data.weeks.week2),
        week3: Math.round(data.weeks.week3),
        week4: Math.round(data.weeks.week4),
        week5: Math.round(data.weeks.week5)
      }
    }));

    return reply.send(result);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ error: 'Server error', details: error.message });
  }
}

  async getAnalytics(request, reply) {
    const { agencyId, startDate, endDate } = request.query;
    try {
      const where = {
        route: {
          agency_id: agencyId
        }
      };

      if (startDate && endDate) {
        where.trip_date = {
          gte: new Date(startDate),
          lte: new Date(endDate)
        };
      }

      // Parallel execution of both queries for better performance
      const [bookingStats, spendOverTimeRaw] = await Promise.all([
        // Get bookings by route with route info in a single query
        prisma.bookings.groupBy({
          by: ['route_id'],
          where,
          _count: true
        }).then(async (bookings) => {
          if (!bookings.length) return [];
          
          const routes = await prisma.route.findMany({
            where: { 
              AND: [
                { id: { in: bookings.map(b => b.route_id) } },
                { agency_id: agencyId }
              ]
            },
            select: { id: true, route_code: true }
          });

          // Create a map for faster lookups
          const routeMap = new Map(routes.map(r => [r.id, r.route_code]));
          
          return bookings
            .map(b => ({
              route: routeMap.get(b.route_id) || null,
              bookings: b._count
            }))
            .sort((a, b) => b.bookings - a.bookings); // Sort by booking count descending
        }),

        // Get spend over time data
        prisma.bookings.groupBy({
          by: ['trip_date'],
          where,
          _sum: {
            cost: true
          }
        }).then(monthlySpend => {
          const monthMap = {};
          monthlySpend.forEach(ms => {
            if (ms.trip_date) {
              const date = new Date(ms.trip_date);
              const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
              if (!monthMap[monthKey]) {
                monthMap[monthKey] = { month: monthKey, total: 0 };
              }
              monthMap[monthKey].total += ms._sum.cost || 0;
            }
          });
          return Object.values(monthMap).sort((a, b) => new Date(a.month) - new Date(b.month));
        })
      ]);

      return reply.send({ 
        bookingsByRoute: bookingStats, 
        spendOverTime: spendOverTimeRaw 
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Server error', details: error.message });
    }
  }

  async getReviews(request, reply){
    const { agencyId, startDate, endDate } = request.query;
    try {
      if (!agencyId) {
        return reply.code(400).send({ error: 'agencyId is required' });
      }
      
      // Build date filter if present
      const dateFilter = (startDate && endDate)
        ? { gte: new Date(startDate), lte: new Date(endDate) }
        : undefined;

      // Find reviews (BookingFeedback) with at least one booking for this agency
      const reviews = await request.prisma.bookingFeedback.findMany({
        // where: {
        //   bookings: {
        //     some: {
        //       route: { agency_id: agencyId },
        //       ...(dateFilter ? { trip_date: dateFilter } : {}),
        //       ...(request.query.userId ? { userId: request.query.userId } : {})
        //     }
        //   }
        // },
        include: {
          bookings: {
            where: {
              route: { agency_id: agencyId },
              ...(dateFilter ? { trip_date: dateFilter } : {}),
              ...(request.query.userId ? { userId: request.query.userId } : {})
            },
            include: {
              user: {
                include: {
                  agency: true
                }
              },
              route: true,
              dispatch: {
                include: {
                  driver: true
                }
              }
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      });

      console.log(reviews)

      // Format output
      const formatted = reviews.map(review => {
        // Get reviewer info from the first booking's user
        const firstBooking = review.bookings[0];
        const reviewer = firstBooking?.user;
        
        return {
          id: review.id,
          rating: review.rating,
          comment: review.comment,
          created_at: review.created_at,
          reviewer: {
            id: reviewer?.id,
            name: reviewer?.username,
            email: reviewer?.email,
            agency: {
              id: reviewer?.agency?.id,
              name: reviewer?.agency?.name
            }
          },
          bookings: review.bookings.map(booking => ({
            id: booking.id,
            code: booking.code,
            user: { 
              id: booking.user?.id, 
              name: booking.user?.username,
              email: booking.user?.email 
            },
            route: {
              id: booking.route?.id,
              route_code: booking.route?.route_code
            },
            driver: booking.dispatch?.driver ? {
              id: booking.dispatch.driver.id,
              name: booking.dispatch.driver.username,
              email: booking.dispatch.driver.email
            } : null,
            status: booking.status,
            created_at: booking.created_at
          }))
        };
      });

      return reply.send(formatted);
    } catch(error){
      request.log.error(error);
      return reply.code(500).send({ error: 'Server error', details: error.message });
    }
  }
}

module.exports = CapAdminDashboardHandler;

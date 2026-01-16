const { SentryErrorLogging } = require("../../../utils/exceptionHandler.js");
const { DateTime } = require("luxon");

class ReportsHandler {
  /**
   * Retrieves a passenger spending report for users (non-admin view).
   */
  async getPassengerSpendingReport(req, res) {
    try {
      const {
        startDate,
        endDate,
        routeId,
        session,
        routeType,
        clientId,
        status,
        agency_id,
      } = req.body;

      // Build filters for bookings
      const where = {};

      // --- LUXON DATE HANDLING START ---
      if (startDate && endDate) {
        // Parse input dates and set time to start/end of day
        const start = DateTime.fromISO(startDate).startOf("day");
        const end = DateTime.fromISO(endDate).endOf("day");

        where.trip_date = {
          gte: start.toJSDate(), // Convert to JS Date for Prisma
          lte: end.toJSDate(), // Convert to JS Date for Prisma
        };
      } else {
        // Default to last calendar month: Get first and last day of previous month
        const lastMonthStart = DateTime.now()
          .startOf("month")
          .minus({ months: 1 })
          .startOf("day");
        const lastMonthEnd = DateTime.now()
          .startOf("month")
          .minus({ days: 1 })
          .endOf("day");

        where.trip_date = {
          gte: lastMonthStart.toJSDate(),
          lte: lastMonthEnd.toJSDate(),
        };
        console.log(
          `[getPassengerSpendingReport] Default date filter: ${lastMonthStart.toISO()} to ${lastMonthEnd.toISO()}`
        );
      }
      // --- LUXON DATE HANDLING END ---

      if (routeId) where.route_id = routeId;
      if (session) where.session = session;
      if (routeType) where.route = { route_type: routeType.toUpperCase() };
        const userRole = req.user.role;


      if(userRole.toLowerCase() === 'capadmin'){
        let userAgency = await req.prisma.user.findUnique({
          where:{
            id:req.user.id
          },select:{
            agencyId:true
          }
        })
        where.route = { agency_id: userAgency.agencyId } 
        where.user = { agencyId: userAgency.agencyId };
      }

      if (agency_id) {
        where.user = { agencyId: agency_id };
      } else if (clientId) {
        // Find all agencies with parentAgencyId == clientId
        const childAgencies = await req.prisma.agency.findMany({
          where: { parentAgencyId: clientId },
          select: { id: true },
        });
        const childAgencyIds = childAgencies.map((a) => a.id);
        // Include users with agencyId == clientId or any child agency
        where.user = {
          agencyId: {
            in: [clientId, ...childAgencyIds],
          },
        };
      }

      // Only get completed, onboard, and no-show bookings (override any status filter from request)
      where.status = {
        in: ["COMPLETED", "ONBOARD", "NO_SHOW"],
      };

      // Fetch bookings with user info
      const bookings = await req.prisma.bookings.findMany({
        where,
        include: {
          user: {
            include: {
              agency: true,
            },
          },
        },
      });

      // Aggregate by passenger
      const passengerMap = {};
      let totalCompleted = 0;
      let totalNoShows = 0;
      let totalNoBooking = 0;
      let totalBookings = 0;

      for (const booking of bookings) {
        const passengerKey = `${booking.user.username} - ${booking.user.index_no}`;
        if (!passengerMap[passengerKey]) {
          passengerMap[passengerKey] = {
            PassengerName: booking.user.username,
            Agency: booking.user.agency?.name || "N/A",
            IndexNo: booking.user.index_no,
            contractExpiry: booking.user.contract_expiry
                  ? DateTime.fromJSDate(booking.user.contract_expiry).toFormat('dd/MM/yy HH:mm')
                  : "N/A",
            Completed: 0,
            Noshow: 0,
            NoBooking: 0,
          };
        }

        // Check multiple possible status values
        const status = booking.status?.toUpperCase();
        if (
          status === "COMPLETED" ||
          status === "COMPLETE" ||
          status === "BOARDED" ||
          status === "ONBOARD"
        ) {
          passengerMap[passengerKey].Completed += 1;
          totalCompleted += 1;
        } else if (
          status === "NO_SHOW" ||
          status === "NOSHOW" ||
          status === "NO-SHOW"
        ) {
          passengerMap[passengerKey].Noshow += 1;
          totalNoShows += 1;
        } else if (
          status === "NO_BOOKING" ||
          status === "NOBOOKING" ||
          status === "NO-BOOKING"
        ) {
          passengerMap[passengerKey].NoBooking += 1;
          totalNoBooking += 1;
        }
        totalBookings += 1;
      }

      // Prepare result
      const result = Object.values(passengerMap);

      // Calculate statistics for frontend
      const statistics = {
        totalTrips: bookings.length,
        totalReservations: totalBookings,
        totalOnBoard: totalCompleted,
        totalNoShows: totalNoShows,
        totalNoBooking: totalNoBooking,
        totalCost: 0,
        totalDistance: 0,
      };

      return res.status(200).send({
        success: true,
        data: result,
        statistics: statistics,
      });
    } catch (error) {
      SentryErrorLogging(error);
      console.log("Error fetching passenger spending report:", error);
      return res.status(500).send({ details: "Service currently unavailable" });
    }
  }


  /**
   * Retrieves a driver trip report.
   */


async getDriverTripsReport(req, res) {
    try {
        const { startDate, endDate, searchQuery } = req.body;

        const where = {};

        if (startDate && endDate) {
            const start = DateTime.fromISO(startDate).startOf("day");
            const end = DateTime.fromISO(endDate).endOf("day");
            
            if (start.isValid && end.isValid) {
                 where.tripStart = {
                    gte: start.toJSDate(),
                    lte: end.toJSDate(),
                };
            }
        } else {
            const lastMonthStart = DateTime.now().minus({ months: 1 }).startOf('month');
            const lastMonthEnd = lastMonthStart.endOf('month');
            where.tripStart = {
                gte: lastMonthStart.toJSDate(),
                lte: lastMonthEnd.toJSDate(),
            };
        }

        if (searchQuery) {
            where.OR = [
                {
                    driver: {
                        username: {
                            contains: searchQuery,
                            mode: 'insensitive', 
                        },
                    },
                },
                {
                    vehicle: {
                        registration: {
                            contains: searchQuery,
                            mode: 'insensitive',
                        },
                    },
                },
            ];
        }

        console.log("Executing report query with filters:", JSON.stringify(where, null, 2));

        const reports = await req.prisma.driverReport.findMany({
            where,
            include: {
                route: { select: { start_point: true, end_point: true } },
                vehicle: { select: { registration: true } },
                driver: { select: { username: true } },
            },
            orderBy: {
                tripStart: 'desc'
            }
        });

        const statistics = reports.reduce((acc, report) => {
            acc.totalDispatches += 1;
            acc.totalDistance += report.distance || 0;
            acc.totalOnboard += report.pass_onboard || 0;
            acc.totalNoShows += report.pass_noshow || 0;
            return acc;
        }, {
            totalDispatches: 0,
            totalDistance: 0,
            totalOnboard: 0,
            totalNoShows: 0
        });

        return res.status(200).send({
            success: true,
            data: reports,
            statistics: statistics,
        });

    } catch (error) {
        SentryErrorLogging(error);
        console.error("Error fetching driver performance report:", error);
        return res.status(500).send({ success: false, details: "Service currently unavailable" });
    }
}

  /**
   * Retrieves a passenger spending report for admin view.
   */
  async getAdminPassengerSpendingReport(req, res) {
    try {
      console.log("[getPassengerSpendingReport]", req.body);
      const {
        startDate,
        endDate,
        routeId,
        session,
        routeType,
        clientId,
        status,
        agency_id,
      } = req.body;

      const where = {};

      if (startDate && endDate) {
        const start = DateTime.fromISO(startDate).startOf("day");
        const end = DateTime.fromISO(endDate).endOf("day");

        where.trip_date = {
          gte: start.toJSDate(), 
          lte: end.toJSDate(), 
        };
      } else {
        const lastMonthStart = DateTime.now()
          .startOf("month")
          .minus({ months: 1 })
          .startOf("day");
        const lastMonthEnd = DateTime.now()
          .startOf("month")
          .minus({ days: 1 })
          .endOf("day");

        where.trip_date = {
          gte: lastMonthStart.toJSDate(),
          lte: lastMonthEnd.toJSDate(),
        };
        console.log(
          `[getPassengerSpendingReport] Default date filter: ${lastMonthStart.toISO()} to ${lastMonthEnd.toISO()}`
        );
      }

      if (routeId) where.route_id = routeId;
      if (session) where.session = session;
      if (routeType) where.route = { route_type: routeType.toUpperCase() };
      if (agency_id) {
        where.user = { agencyId: agency_id };
      }

      where.status = {
        in: ["COMPLETED", "ONBOARD", "NO_SHOW"],
      };

      const bookings = await req.prisma.bookings.findMany({
        where,
        include: {
          user: true,
        },
      });

      const uniqueStatuses = [...new Set(bookings.map((b) => b.status))];
      console.log(
        `[getPassengerSpendingReport] Found ${bookings.length} bookings with statuses:`,
        uniqueStatuses
      );

      const passengerMap = {};
      let totalCompleted = 0;
      let totalNoShows = 0;
      let totalBookings = 0;

      for (const booking of bookings) {
        const passengerKey = `${booking.user.username} - ${booking.user.index_no}`;
        if (!passengerMap[passengerKey]) {
          passengerMap[passengerKey] = {
            PassengerName: booking.user.username,
            IndexNo: booking.user.index_no,
            contractExpiry: booking.user.contract_expiry,
            Completed: 0,
            Noshow: 0,
          };
        }

        const status = booking.status?.toUpperCase();
        if (
          status === "COMPLETED" ||
          status === "COMPLETE" ||
          status === "BOARDED" ||
          status === "ONBOARD"
        ) {
          passengerMap[passengerKey].Completed += 1;
          totalCompleted += 1;
        } else if (
          status === "NO_SHOW" ||
          status === "NOSHOW" ||
          status === "NO-SHOW"
        ) {
          passengerMap[passengerKey].Noshow += 1;
          totalNoShows += 1;
        }
        totalBookings += 1;
      }

      const result = Object.values(passengerMap);
      const statistics = {
        totalTrips: bookings.length,
        totalReservations: totalBookings,
        totalOnBoard: totalCompleted,
        totalNoShows: totalNoShows,
        totalCost: 0,
        totalDistance: 0,
      };

      return res.status(200).send({
        success: true,
        data: result,
        statistics: statistics,
      });
    } catch (error) {
      SentryErrorLogging(error);
      console.log("Error fetching passenger spending report:", error);
      return res.status(500).send({ details: "Service currently unavailable" });
    }
  }

  /**
   * Retrieves filtered trip reports.
   */

  async getFilteredTripReports(req, res) {
    try {
      const { session, route_type, route_id, client_id, startDate, endDate } =
        req.body;

      const where = {
        trip_status: "COMPLETED",
      };
      const routeWhere = {};
      const userRole = req.user.role;


      if(userRole.toLowerCase() === 'capadmin'){
        let userAgency = await req.prisma.user.findUnique({
          where:{
            id:req.user.id
          },select:{
            agencyId:true
          }
        })
        routeWhere.agency_id = userAgency.agencyId
      }

      if (session) {
        where.trip_leg = session.toUpperCase();
      }

      if (route_type) routeWhere.route_type = route_type.toUpperCase();
      if (Object.keys(routeWhere).length > 0) where.route = routeWhere;

      if (route_id) {
        where.route_id = route_id;
      }

      if (client_id) routeWhere.agency_id = client_id;
      

      if (Object.keys(routeWhere).length > 0) {
        where.route = routeWhere;
      }

      if (startDate && endDate) {
        const start = DateTime.fromISO(startDate).startOf("day");
        const end = DateTime.fromISO(endDate).endOf("day");

        where.trip_date = {
          gte: start.toJSDate(),
          lte: end.toJSDate(),
        };
      } else {
        const today = DateTime.now().endOf("day");
        const startOfMonth = DateTime.now().startOf("month").startOf("day");
        where.trip_date = {
          gte: startOfMonth.toJSDate(),
          lte: today.toJSDate(),
        };
      }

      console.log("[getFilteredTripReports] where:", where);

      const trips = await req.prisma.trip.findMany({
        where: {
          ...where
        },
        include: {
          route: {
            include: {
              default_vehicle: true,
              client: true,
            },
          },
          dispatch: {
            include: {
              vehicle: true,
              driver: true,
              bookings: { 
                include: {
                  user: true,
                },
              },
            },
          },
        },
        orderBy: { trip_date: "desc" },
      });

      let totalCost = 0;
      let totalReservations = 0;
      let totalOnBoard = 0;
      let totalNoShows = 0;
      let totalNoCodeBookings = 0;
      let totalDistance = 0;

      for (const trip of trips) {
        if (!trip.dispatch) continue;

        for (const dispatch of trip.dispatch) {
          totalCost += dispatch.total_trip_cost || 0;
          totalDistance += dispatch.trackedDistance || 0;

          if (!dispatch.bookings) continue;
          
          totalReservations += dispatch.bookings.length;

          for (const booking of dispatch.bookings) {
            const status = booking.status?.toUpperCase();
            if (status === "COMPLETED" || status === "ONBOARD") {
                totalOnBoard += 1;
            } else if (status === "NO_SHOW") {
                totalNoShows += 1;
            } else if (status === "NO_BOOKING") {
                totalNoCodeBookings += 1;
            }
          }
        }
      }

      const statistics = {
        totalTrips: trips.length,
        totalCost: totalCost.toFixed(2),
        totalReservations: totalReservations,
        totalOnBoard: totalOnBoard,
        totalNoShows: totalNoShows,
        totalNoCodeBookings: totalNoCodeBookings,
        totalDistance: totalDistance.toFixed(2)
      };


      const result = trips
        .flatMap((trip) => {
          if (!trip.route || !Array.isArray(trip.dispatch)) return [];

          return trip.dispatch.map((dispatch) => {
            
            const totalReservations = dispatch.bookings?.length || 0;
            const noShows = dispatch.bookings?.filter((tc) => tc?.status === "NO_SHOW").length || 0;
            const noCodeBookings = dispatch.bookings?.filter((tc) => tc?.status === "NO_BOOKING").length || 0;
            const onBoard = dispatch.bookings?.filter((tc) => tc?.status === "COMPLETED" || tc.status === "ONBOARD").length || 0;
            
            const distance = dispatch.trackedDistance || 0;
            const totalCost = dispatch.total_trip_cost || 0;

            const tripDateLuxon = DateTime.fromJSDate(trip.trip_date);
            const pickUpTimeLuxon = dispatch.started_at ? DateTime.fromJSDate(dispatch.started_at) : null;
            const dropOffTimeLuxon = dispatch.ended_at ? DateTime.fromJSDate(dispatch.ended_at) : null;

            return {
              trip_id: trip.id,
              dispatch_id: dispatch.id,
              route: trip.route?.route_code || "N/A",
              trip_code: trip.trip_code || "_",
              agency: trip.route?.client?.name || "N/A",
              date: tripDateLuxon.toISODate(),
              pickup_time: pickUpTimeLuxon ? pickUpTimeLuxon.toLocaleString(DateTime.TIME_SIMPLE) : "N/A",
              dropoff_time: dropOffTimeLuxon ? dropOffTimeLuxon.toLocaleString(DateTime.TIME_SIMPLE) : "N/A",
              session: trip.trip_leg?.toLowerCase() || "N/A",
              vehicle: dispatch.vehicle?.registration || "Unassigned",
              driver: dispatch.driver?.username || "Unassigned",
              vehicle_capacity: (() => {
                function getCapacityString(n) {
                  if (n === 0) return "";
                  if (n <= 3) return "4 seater";
                  if (n <= 9) return "9 seater";
                  if (n <= 14) return "14 seater";
                  if (n <= 22) return "22 seater";
                  const main = "22 seater";
                  const remainder = n - 22;
                  const rest = getCapacityString(remainder);
                  return rest ? `${main} & ${rest}` : main;
                }
                const n = totalReservations;
                if (n === 0) return "N/A";
                return getCapacityString(n);
              })(),
              reservations: totalReservations.toLocaleString(),
              noShows: noShows.toLocaleString(),
              onBoard: onBoard.toLocaleString(),
              noCodeBookings: noCodeBookings.toLocaleString(),
              distance: Number(distance.toFixed(2)).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
              "cost/km":
                distance > 0 ? (totalCost / distance).toFixed(2) : "0.00",
              trip_cost: Number(totalCost.toFixed(2)).toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              ),
            };
          });
        })
        .filter(Boolean);

      return res.status(200).send({
        success: true,
        data: result || [],
        statistics,
      });
    } catch (error) {
      SentryErrorLogging(error);
      console.log("Error fetching trip reports: ", error);
      return res.status(500).send({ details: "Service currently unavailable" });
    }
  }

  async getRouteBookingsReport(req, res) {
    try {
      const {
        clientId,
        routeId,
        agency_id,
        startDate,
        endDate,
        session,
        routeType,
        searchQuery,
        sortBy = "created_at",
        sortOrder = "desc",
      } = req.body;


      const where = {};
      const routeWhere = {};

      const userRole = req.user.role;


      if(userRole.toLowerCase() === 'capadmin'){
        let userAgency = await req.prisma.user.findUnique({
          where:{
            id:req.user.id
          },select:{
            agencyId:true
          }
        })
        routeWhere.agency_id = userAgency.agencyId
        where.user = { agencyId: userAgency.agencyId }
      }

      if (clientId || req.body.client_id) {
        routeWhere.agency_id = clientId || req.body.client_id;
      }
      if (agency_id || req.body.agency_id) {
        where.user = { agencyId: agency_id || req.body.agency_id };
      }
      if (routeId || req.body.route_id) {
        where.route_id = routeId || req.body.route_id;
      }
      if (routeType || req.body.route_type) {
        routeWhere.route_type = (
          routeType || req.body.route_type
        ).toUpperCase();
      }

      if (Object.keys(routeWhere).length > 0) {
        if (where.route_type) delete where.route_type;
        where.route = routeWhere;
      }

      const timezone = "Africa/Nairobi";

      if (startDate && endDate) {
        const start = DateTime.fromISO(startDate, { zone: timezone }).startOf(
          "day"
        );
        const end = DateTime.fromISO(endDate, { zone: timezone }).endOf("day");
        where.trip_date = {
          gte: start.toJSDate(),
          lte: end.toJSDate(),
        };
      } else {
        // Default to data from the beginning of the current month, calculated in EAT
        const nowEAT = DateTime.now().setZone(timezone);
        const today = nowEAT.endOf("day");
        const startOfMonth = nowEAT.startOf("month").startOf("day");
        where.trip_date = {
          gte: startOfMonth.toJSDate(),
          lte: today.toJSDate(),
        };
      }
      // --- LUXON DATE HANDLING END ---

      // Add session filter (omitted for brevity, no date logic here)
      if (session) {
        where.session =
          session === "MORNING"
            ? "INBOUND"
            : session === "EVENING"
            ? "OUTBOUND"
            : "SECURITY";
      }

      // Add search condition (omitted for brevity, no date logic here)
      if (searchQuery) {
        where.OR = [
          {
            user: { username: { contains: searchQuery, mode: "insensitive" } },
          },
          { user: { email: { contains: searchQuery, mode: "insensitive" } } },
          { code: { contains: searchQuery, mode: "insensitive" } },
          {
            route: {
              route_code: { contains: searchQuery, mode: "insensitive" },
            },
          },
        ];
      }

      // Build orderBy clause
      const orderBy = {
        [sortBy]: sortOrder,
      };

      // Fetch bookings with all filters applied
      const bookings = await req.prisma.bookings.findMany({
        where,
        orderBy,
        include: {
          user: {
            include: {
              agency: true,
            },
          },
          route: {
            include: {
              stages: true,
              client: true,
            },
          },
          dispatch: {
            include: {
              vehicle: true,
              driver: true,
            },
          },
          stage: true,
        },
      });

      // Format the bookings data
      const formattedBookings = bookings.map((booking) => {
       
        // Convert Prisma dates to Luxon objects, forcing them to the EAT/Nairobi timezone
        const timezone = "Africa/Nairobi";
        const tripDateLuxon = DateTime.fromJSDate(booking.trip_date, {
          zone: timezone,
        });
        const boardTimeLuxon = booking.board_time
          ? DateTime.fromJSDate(booking.board_time, { zone: timezone })
          : null;
        const alightTimeLuxon = booking.alight_time
          ? DateTime.fromJSDate(booking.alight_time, { zone: timezone })
          : null;

        const costValue =
          typeof booking.cost === "number" && !isNaN(booking.cost)
            ? booking.cost
            : 0;
        const distanceValue = booking.offBoardDistance - booking.onBoardingDistance;
        const costPerKmValue = booking.dispatch?.cost_per_km || 0;

        return {
          booking_code: `BK${String(booking.code).padStart(6, "0")}`,
          passengerName: booking.user.username,
          passengerIndexNumber: booking.user.index_no,
          passengerContractExpiry: booking.user.contract_expiry,
          pickUpLocation: booking.boarded_at || "N/A",
          dropOffLocation: booking.alighted_at || "N/A",
          vehicle: booking.dispatch?.vehicle?.registration || "Unassigned",
          driver: booking.dispatch?.driver?.username || "Unassigned",
          vehicleCapacity: booking.dispatch?.vehicle?.capacity || "N/A",
          // Use Luxon for date and time formatting (now guaranteed EAT)
          tripDate: tripDateLuxon.toLocaleString(DateTime.DATETIME_SHORT),
          board_time: boardTimeLuxon
            ? boardTimeLuxon.toLocaleString(DateTime.TIME_SIMPLE)
            : "N/A",
          alight_time: alightTimeLuxon
            ? alightTimeLuxon.toLocaleString(DateTime.TIME_SIMPLE)
            : "N/A",
          agency: booking.user?.agency?.name || "N/A",
          route_code: booking.route?.route_code || "N/A",
          session: booking.session || "N/A",
          stage: booking.stage?.name || "N/A",
          status:
            booking.status.charAt(0).toUpperCase() +
            booking.status.slice(1).toLowerCase(),
          // --- FORMATTING TO 2 DECIMAL PLACES ---
          cost: costValue.toFixed(2),
          distanceTravelled: distanceValue.toFixed(2),
          costPerKM: costPerKmValue.toFixed(2),
          // -------------------------------------
        };
      });

      // Calculate route-based statistics (omitted for brevity, no date logic here)
      const routeMap = {};
      for (const booking of formattedBookings) {
        const route_code = booking.route_code;
        const route_name = booking.route_code;
        const route_type = booking.route_type || "N/A";
        if (!routeMap[route_code]) {
          routeMap[route_code] = {
            route_code,
            route_name,
            route_type,
            new: 0,
            reserved: 0,
            confirmed: 0,
            onboard: 0,
            completed: 0,
            no_show: 0,
            no_booking: 0,
            cancelled: 0,
            total: 0,
            summary: { total: 0, active: 0, completed: 0, cancelled: 0 },
          };
        }
        routeMap[route_code].total += 1;
        switch (booking.status.toUpperCase()) {
          case "NEW":
            routeMap[route_code].new += 1;
            break;
          case "RESERVED":
            routeMap[route_code].reserved += 1;
            break;
          case "CONFIRMED":
            routeMap[route_code].confirmed += 1;
            break;
          case "ONBOARD":
            routeMap[route_code].onboard += 1;
            break;
          case "COMPLETED":
            routeMap[route_code].completed += 1;
            break;
          case "NO_SHOW":
            routeMap[route_code].no_show += 1;
            break;
          case "NO_BOOKING":
            routeMap[route_code].no_booking += 1;
            break;
          case "CANCELLED":
            routeMap[route_code].cancelled += 1;
            break;
        }
      }
      // Compute summary fields
      for (const route of Object.values(routeMap)) {
        route.summary = {
          total: route.total,
          active: route.new + route.reserved + route.confirmed + route.onboard,
          completed: route.completed,
          cancelled: route.no_show + route.no_booking + route.cancelled,
        };
      }
      const routeBreakdown = Object.values(routeMap);

      // Calculate overall statistics (omitted for brevity, no date logic here)
      const statistics = {
        totalBookings: formattedBookings.length,
        activeBookings: routeBreakdown.reduce(
          (acc, curr) => acc + curr.summary.active,
          0
        ),
        completedBookings: routeBreakdown.reduce(
          (acc, curr) => acc + curr.summary.completed,
          0
        ),
        cancelledBookings: routeBreakdown.reduce(
          (acc, curr) => acc + curr.summary.cancelled,
          0
        ),
        routeTypes: {
          regular: routeBreakdown.filter((r) => r.route_type === "REGULAR")
            .length,
          security: routeBreakdown.filter((r) => r.route_type === "SECURITY")
            .length,
        },
      };

      return res.status(200).send({
        success: true,
        data: formattedBookings,
        routeBreakdown,
        statistics,
      });
    } catch (error) {
      SentryErrorLogging(error);
      console.log("Error fetching route bookings report: ", error);
      return res.status(500).send({ details: "Service currently unavailable" });
    }
  }
}

module.exports = { ReportsHandler };

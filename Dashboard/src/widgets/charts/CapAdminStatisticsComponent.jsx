import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as PieTooltip,
  Legend as PieLegend,
} from "recharts";
import { ArrowUpIcon, ArrowDownIcon } from "@heroicons/react/24/outline";
import { Typography } from "@material-tailwind/react";
import { fetchCapAdminMetrics, fetchTripMetrics } from "@/apis/capAdmin";
import { fetchRevenueByMonth as fetchExpenditureByMonth } from "@/apis/capAdmin";
import sendSentryAlert from "@/utils/sentryUtil";
import Chart from "react-apexcharts";

// Define all booking statuses
const BOOKING_STATUSES = ["NEW", "COMPLETED", "NO_SHOW", "NO_BOOKING"];

const COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#f97316",
  "#6b7280",
  "#ec4899",
];

const CARD_COLORS = [
  "bg-blue-500",
  "bg-purple-500",
  "bg-teal-500",
  "bg-indigo-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-amber-500",
];

// Utility function to format numbers with commas
const formatNumber = (number) => {
  return Number(number).toLocaleString("en-US");
};

// Utility function to format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "KES",
  }).format(amount);
};

const CapAdminStatisticsComponent = () => {
  const [bookingsMetrics, setBookingsMetrics] = useState({
    newBookings: 0,
    completedBookings: 0,
    noShowBookings: 0,
    noCodeBookings: 0,
  });
  const [monthlyBookingsData, setMonthlyBookingsData] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);
  const [bookingsSelectedYear, setBookingsSelectedYear] = useState(
    new Date().getFullYear()
  );
  const [pieSelectedYear, setPieSelectedYear] = useState(
    new Date().getFullYear()
  );
  const [pieSelectedMonth, setPieSelectedMonth] = useState(
    new Date().getMonth() + 1
  );

  const [expenditureData, setExpenditureData] = useState([]);
  const [allExpenditureData, setAllExpenditureData] = useState({});
  const [availableYears, setAvailableYears] = useState([]);
  const [expenditureLoading, setexpenditureLoading] = useState(false);
  const [revenueError, setRevenueError] = useState(null);

  const [tripsMetrics, setTripsMetrics] = useState({
    today: {
      REGULAR: { INBOUND: 0, OUTBOUND: 0 },
      SECURITY: { INBOUND: 0, OUTBOUND: 0 },
    },
    yesterday: { count: 0, last_week_same_day_count: 0 },
    this_week: { count: 0, last_week_count: 0 },
    this_month: {
      count: 0,
      last_month_count: 0,
      by_leg: { REGULAR: {}, SECURITY: {} },
    },
  });
  const [tripsLoading, setTripsLoading] = useState(false);
  const [tripsError, setTripsError] = useState(null);
  const [tripsSelectedYear, setTripsSelectedYear] = useState(
    new Date().getFullYear()
  );

  // Fetch all expenditure data for possible years to determine unique years with data
  useEffect(() => {
    const fetchAllYearsData = async () => {
      setexpenditureLoading(true);
      try {
        const token = localStorage.getItem("token");
        const userDetails = JSON.parse(localStorage.getItem("userDetails"));
        const agencyId = userDetails?.agencyId;

        const possibleYears = Array.from(
          { length: 5 },
          (_, i) => new Date().getFullYear() - i
        );
        const dataMap = {};
        const yearsWithData = [];

        for (const y of possibleYears) {
          const resp = await fetchExpenditureByMonth(token, agencyId, y);
          if (resp !== false && resp.some((item) => item.revenue > 0)) {
            dataMap[y] = resp;
            yearsWithData.push(y);
          }
        }

        const sortedYears = yearsWithData.sort((a, b) => b - a); // Newest first
        setAllExpenditureData(dataMap);
        setAvailableYears(sortedYears);

        // Set defaults to latest available year
        if (sortedYears.length > 0) {
          setBookingsSelectedYear(sortedYears[0]);
          setPieSelectedYear(sortedYears[0]);
          setTripsSelectedYear(sortedYears[0]);
        }
      } catch (error) {
        sendSentryAlert(error.message);
        setRevenueError("Error fetching available years data.");
      } finally {
        setexpenditureLoading(false);
      }
    };

    fetchAllYearsData();
  }, []);

  // Update expenditureData when selected year changes
  useEffect(() => {
    const dataForYear = allExpenditureData[bookingsSelectedYear];
    setExpenditureData(dataForYear || []);
  }, [bookingsSelectedYear, allExpenditureData]);

  // Fetch bookings, monthly bookings, and trips metrics
  useEffect(() => {
    const fetchData = async () => {
      try {
        setBookingsLoading(true);
        setTripsLoading(true);
        const token = localStorage.getItem("token");
        const userDetails = JSON.parse(localStorage.getItem("userDetails"));
        const agencyId = userDetails?.agencyId;

        const capMetrics = await fetchCapAdminMetrics(token, agencyId);
        if (capMetrics === false) {
          throw new Error("Failed to fetch bookings metrics");
        }
        setBookingsMetrics(capMetrics.bookings || {});

        const firstDayOfMonth = new Date(
          pieSelectedYear,
          pieSelectedMonth - 1,
          1
        )
          .toISOString()
          .split("T")[0];
        const lastDayOfMonth = new Date(pieSelectedYear, pieSelectedMonth, 0)
          .toISOString()
          .split("T")[0];
        const monthFilters = {
          startDate: firstDayOfMonth,
          endDate: lastDayOfMonth,
        };
        const monthBookings = await fetchCapAdminMetrics(
          token,
          agencyId,
          monthFilters
        );
        if (monthBookings === false) {
          throw new Error("Failed to fetch monthly bookings");
        }
        setMonthlyBookingsData(monthBookings?.bookings || []);

        // Fetch trip metrics
        const tripMetrics = await fetchTripMetrics(token, agencyId);
        if (tripMetrics === false) {
          throw new Error("Failed to fetch trips metrics");
        }
        setTripsMetrics(tripMetrics);
      } catch (error) {
        sendSentryAlert(error.message);
        setBookingsError("Error fetching bookings data.");
        setTripsError("Error fetching trips data.");
      } finally {
        setBookingsLoading(false);
        setTripsLoading(false);
      }
    };

    fetchData();
  }, [pieSelectedYear, pieSelectedMonth]);

  // Bookings Calculations
  const bookingStats = {
    bookingsToday: {
      total:
        (bookingsMetrics.newBookings || 0) +
        (bookingsMetrics.completedBookings || 0) +
        (bookingsMetrics.noShowBookings || 0) +
        (bookingsMetrics.noCodeBookings || 0),
      regular: 0,
      security: 0,
    },
  };

  const todayTotalBookings = bookingStats.bookingsToday.total;

  const calculateBookingsByStatus = () => {
    const statusCounts = {
      NEW: bookingsMetrics.newBookings || 0,
      COMPLETED: bookingsMetrics.completedBookings || 0,
      NO_SHOW: bookingsMetrics.noShowBookings || 0,
      NO_BOOKING: bookingsMetrics.noCodeBookings || 0,
    };

    return BOOKING_STATUSES.filter((status) => status !== "TOTAL").map(
      (status) => ({
        name: status.replace(/_/g, " "),
        value: statusCounts[status] || 0,
      })
    );
  };

  // Trips Calculations
  const tripStats = {
    tripsToday: {
      total:
        (tripsMetrics.today?.REGULAR?.INBOUND || 0) +
        (tripsMetrics.today?.REGULAR?.OUTBOUND || 0) +
        (tripsMetrics.today?.SECURITY?.INBOUND || 0) +
        (tripsMetrics.today?.SECURITY?.OUTBOUND || 0),
      regular:
        (tripsMetrics.today?.REGULAR?.INBOUND || 0) +
        (tripsMetrics.today?.REGULAR?.OUTBOUND || 0),
      security:
        (tripsMetrics.today?.SECURITY?.INBOUND || 0) +
        (tripsMetrics.today?.SECURITY?.OUTBOUND || 0),
    },
  };

  const todayTotalTrips = tripStats.tripsToday.total;

  const calculateTripsByMonth = () => {
    const baseTrips = tripsMetrics.this_month?.count || 100;
    const tripsByMonth = {};

    for (let month = 0; month < 12; month++) {
      const monthYear = `${tripsSelectedYear}-${String(month + 1).padStart(
        2,
        "0"
      )}`;
      tripsByMonth[monthYear] = {
        count: Math.round(baseTrips * (0.8 + Math.random() * 0.4)),
      };
    }

    return Object.keys(tripsByMonth)
      .map((month) => ({
        month: new Date(month).toLocaleString("default", {
          month: "short",
          year: "numeric",
        }),
        trips: tripsByMonth[month].count,
      }))
      .sort((a, b) => new Date(a.month) - new Date(b.month));
  };

  const calculateTripsByType = () => {
    const regularTrips =
      (tripsMetrics.this_month?.by_leg?.REGULAR?.INBOUND || 0) +
      (tripsMetrics.this_month?.by_leg?.REGULAR?.OUTBOUND || 0);
    const securityTrips =
      (tripsMetrics.this_month?.by_leg?.SECURITY?.INBOUND || 0) +
      (tripsMetrics.this_month?.by_leg?.SECURITY?.OUTBOUND || 0) +
      (tripsMetrics.this_month?.by_leg?.SECURITY?.SINGLE || 0);
    return [
      { name: "Regular", value: regularTrips },
      { name: "Security", value: securityTrips },
    ].filter((entry) => entry.value > 0);
  };

  const bookingsByStatus = calculateBookingsByStatus();
  const tripsByMonth = calculateTripsByMonth();
  const tripsByType = calculateTripsByType();

  // Comparison function
  const getComparison = (current, previous, label) => {
    const currentValue = Number(current) || 0;
    const previousValue = Number(previous) || 0;
    const diff = currentValue - previousValue;

    if (diff > 0) {
      return {
        diff: formatNumber(diff),
        color: "text-green-600 bg-green-100",
        icon: <ArrowUpIcon className="w-4 h-4 text-green-600" />,
        label: `+${formatNumber(diff)} more than ${label}`,
      };
    } else if (diff < 0) {
      return {
        diff: formatNumber(Math.abs(diff)),
        color: "text-red-600 bg-red-100",
        icon: <ArrowDownIcon className="w-4 h-4 text-red-600" />,
        label: `${formatNumber(Math.abs(diff))} less than ${label}`,
      };
    } else {
      return {
        diff: formatNumber(diff),
        color: "text-gray-600 bg-gray-100",
        icon: null,
        label: `Same as ${label}`,
      };
    }
  };

  const renderComparison = (comparison) => (
    <span
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${comparison.color}`}
    >
      {comparison.icon}
      <span className="ml-1">{comparison.label}</span>
    </span>
  );

  // Trips Comparisons
  const tripsDailyComparison = getComparison(
    tripsMetrics.yesterday?.count || 0,
    tripsMetrics.yesterday?.last_week_same_day_count || 0,
    "same day last week"
  );
  const tripsWeeklyComparison = getComparison(
    tripsMetrics.this_week?.count || 0,
    tripsMetrics.this_week?.last_week_count || 0,
    "previous week"
  );
  const tripsMonthlyComparison = getComparison(
    tripsMetrics.this_month?.count || 0,
    tripsMetrics.this_month?.last_month_count || 0,
    "previous month"
  );

  // Bookings Status Cards
  const statusCards = [
    {
      label: "New Bookings",
      value: formatNumber(bookingsMetrics.newBookings || 0),
      color: CARD_COLORS[0],
    },
    {
      label: "Completed Bookings",
      value: formatNumber(bookingsMetrics.completedBookings || 0),
      color: CARD_COLORS[3],
    },
    {
      label: "No Show",
      value: formatNumber(bookingsMetrics.noShowBookings || 0),
      color: CARD_COLORS[4],
    },
    {
      label: "No Code",
      value: formatNumber(bookingsMetrics.noCodeBookings || 0),
      color: CARD_COLORS[5],
    },
  ];

  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(0, i).toLocaleString("default", { month: "long" })
  );

  // Bookings Chart Options
  const bookingsChartOptions = {
    chart: { type: "line", height: 300, toolbar: { show: false } },
    xaxis: {
      categories: expenditureData.map((entry) => entry.month),
      title: { text: "Month" },
    },
    yaxis: {
      title: { text: "Expenditure" },
      labels: {
        formatter: (value) => formatCurrency(Math.abs(Math.round(value))),
      },
    },

    stroke: { curve: "smooth", width: 3 },
    colors: ["#3b82f6"],
    tooltip: { y: { formatter: (value) => formatCurrency(value) } },
    grid: { borderColor: "#e7e7e7", strokeDashArray: 4 },
  };

  const bookingsChartSeries = [
    {
      name: "Expenditure",
      data: expenditureData.map((entry) => Math.abs(entry.revenue)),
    },
  ];

  // Trips Chart Options
  const tripsChartOptions = {
    chart: { type: "line", height: 300, toolbar: { show: false } },
    xaxis: {
      categories: tripsByMonth.map((entry) => entry.month),
      title: { text: "Month" },
    },
    yaxis: {
      title: { text: "Trips" },
      labels: { formatter: (value) => formatNumber(Math.round(value)) },
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#3b82f6"],
    tooltip: { y: { formatter: (value) => formatNumber(value) } },
    grid: { borderColor: "#e7e7e7", strokeDashArray: 4 },
  };

  const tripsChartSeries = [
    { name: "Trips", data: tripsByMonth.map((entry) => entry.trips) },
  ];

  if (bookingsLoading || expenditureLoading || tripsLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (bookingsError || revenueError || tripsError) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded-lg">
        {bookingsError || revenueError || tripsError}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bookings Status Cards (Daily) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 md:gap-6">
        {statusCards.map((status, index) => (
          <div
            key={status.label}
            className={`rounded-2xl border border-gray-200 ${status.color} p-5 text-white md:p-6`}
          >
            <div className="flex flex-col justify-between h-full">
              <span className="text-md">{status.label} (Today)</span>
              <h3 className="mt-2 text-3xl font-bold">{status.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Trips Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col justify-between h-full">
            <span className="text-md text-gray-800 dark:text-gray-400">
              Trips Today
            </span>
            <h3 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
              {formatNumber(todayTotalTrips)}
            </h3>
            <div className="mt-3 flex space-x-4 text-sm font-medium">
              <span className="text-blue-600">
                Regular: {formatNumber(tripStats.tripsToday.regular)}
              </span>
              <span className="text-red-600">
                Security: {formatNumber(tripStats.tripsToday.security)}
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col justify-between h-full">
            <span className="text-md text-gray-800 dark:text-gray-400">
              Yesterday's Trips
            </span>
            <div className="mt-2 flex items-center justify-between">
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(tripsMetrics.yesterday?.count || 0)}
              </h3>
              {renderComparison(tripsDailyComparison)}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col justify-between h-full">
            <span className="text-md text-gray-800 dark:text-gray-400">
              This Week's Trips
            </span>
            <div className="mt-2 flex items-center justify-between">
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(tripsMetrics.this_week?.count || 0)}
              </h3>
              {renderComparison(tripsWeeklyComparison)}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col justify-between h-full">
            <span className="text-md text-gray-800 dark:text-gray-400">
              This Month's Trips
            </span>
            <div className="mt-2 flex items-center justify-between">
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatNumber(tripsMetrics.this_month?.count || 0)}
              </h3>
              {renderComparison(tripsMonthlyComparison)}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bookings: Bookings by Status */}
        <div className="bg-white p-4 rounded-lg shadow flex flex-col items-center">
          <div className="flex justify-between items-center mb-4 w-full">
            <Typography variant="h6">
              Bookings by Status ({months[pieSelectedMonth - 1]}{" "}
              {pieSelectedYear})
            </Typography>
            <div className="flex space-x-2">
              <select
                value={pieSelectedYear}
                onChange={(e) => setPieSelectedYear(Number(e.target.value))}
                className="border rounded-md p-1 text-gray-700"
              >
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <select
                value={pieSelectedMonth}
                onChange={(e) => setPieSelectedMonth(Number(e.target.value))}
                className="border rounded-md p-1 text-gray-700"
              >
                {months.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {bookingsByStatus.length > 0 &&
          bookingsByStatus.some((entry) => entry.value > 0) ? (
            <PieChart width={400} height={300}>
              <Pie
                data={bookingsByStatus}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {bookingsByStatus.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <PieTooltip formatter={(value) => formatNumber(value)} />
              <PieLegend />
            </PieChart>
          ) : (
            <Typography variant="small" className="text-gray-500 text-center">
              No bookings data available for {months[pieSelectedMonth - 1]}{" "}
              {pieSelectedYear}
            </Typography>
          )}
        </div>

        {/* Trips: Trips by Route Type */}
        <div className="bg-white p-4 rounded-lg shadow">
          <Typography variant="h6" className="mb-4">
            Trips This Month by Route Type
          </Typography>
          {tripsByType.length > 0 ? (
            <div className="flex justify-center">
              <PieChart width={400} height={300}>
                <Pie
                  data={tripsByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${formatNumber(value)}`}
                >
                  {tripsByType.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <PieTooltip formatter={(value) => formatNumber(value)} />
                <PieLegend />
              </PieChart>
            </div>
          ) : (
            <Typography variant="small" className="text-gray-500">
              No trips data available for this month
            </Typography>
          )}
        </div>
      </div>
    </div>
  );
};

export default CapAdminStatisticsComponent;

{
  /* Trips: Trips by Month */
}
{
  /* <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <Typography variant="h6">Trips by Month</Typography>
            <select
              value={tripsSelectedYear}
              onChange={(e) => setTripsSelectedYear(Number(e.target.value))}
              className="border rounded-md p-1 text-gray-700"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          {tripsByMonth.length > 0 &&
          tripsByMonth.some((entry) => entry.trips > 0) ? (
            <Chart
              options={tripsChartOptions}
              series={tripsChartSeries}
              type="line"
              height={300}
              width="100%"
            />
          ) : (
            <Typography variant="small" className="text-gray-500">
              No trips data available
            </Typography>
          )}
        </div> */
}

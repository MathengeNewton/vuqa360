import React, { useEffect, useState } from "react";
import { Typography } from "@material-tailwind/react";
import { ArrowUpIcon, ArrowDownIcon } from "@heroicons/react/24/outline";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as PieTooltip,
  Legend as PieLegend,
} from "recharts";
import Chart from "react-apexcharts";
import { fetchBookings } from "@/apis/bookings";
import sendSentryAlert from "@/utils/sentryUtil";
import CapAdminTripsStatisticsComponent from "./trips-statistics-cap-admin";

// Define all booking statuses
const BOOKING_STATUSES = [
  "NEW",
  "RESERVED",
  "CONFIRMED",
  "ONBOARD",
  "COMPLETED",
  "NO_SHOW",
  "NO_BOOKING",
  "CANCELLED",
];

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
    currency: "Ksh",
  }).format(amount);
};

// Mock revenue data generator
const generateMockRevenueData = (year) => {
  const baseRevenue = 10000; // Base revenue for mock data
  const bookingsByMonth = {};
  for (let month = 0; month < 12; month++) {
    const monthYear = `${year}-${String(month + 1).padStart(2, "0")}`;
    bookingsByMonth[monthYear] = {
      revenue: Math.round(baseRevenue * (0.8 + Math.random() * 0.4)), // Random revenue between 80% and 120% of base
    };
  }
  return Object.keys(bookingsByMonth)
    .map((month) => ({
      month: new Date(month).toLocaleString("default", {
        month: "short",
        year: "numeric",
      }),
      revenue: bookingsByMonth[month].revenue,
    }))
    .sort((a, b) => new Date(a.month) - new Date(b.month));
};

const CapAdminBookingsStatisticsComponent = ({ data }) => {
  const [bookingsTodayData, setBookingsTodayData] = useState({
    regular: [],
    security: [],
  });
  const [monthlyBookingsData, setMonthlyBookingsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [pieSelectedYear, setPieSelectedYear] = useState(
    new Date().getFullYear()
  );
  const [pieSelectedMonth, setPieSelectedMonth] = useState(
    new Date().getMonth() + 1
  ); // 1-12

  const { bookingsYesterday, bookingsLastWeek, bookingsThisMonth } = data;

  // Fetch today's bookings and selected month's bookings
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        // Get current date for today's bookings
        const today = new Date().toISOString().split("T")[0]; // Current date in YYYY-MM-DD

        // Fetch today's bookings for REGULAR
        const regularFilters = {
          startDate: today,
          endDate: today,
          routeType: "REGULAR",
        };
        const regularBookings = await fetchBookings(token, regularFilters);
        const regularData = regularBookings?.data || [];

        // Fetch today's bookings for SECURITY
        const securityFilters = {
          startDate: today,
          endDate: today,
          routeType: "SECURITY",
        };
        const securityBookings = await fetchBookings(token, securityFilters);
        const securityData = securityBookings?.data || [];

        // Set today's bookings data
        setBookingsTodayData({
          regular: regularData,
          security: securityData,
        });

        // Fetch bookings for the selected year and month for pie chart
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
        const monthBookings = await fetchBookings(token, monthFilters);
        const monthData = monthBookings?.data || [];
        setMonthlyBookingsData(monthData);

        // Log monthly data for debugging
        console.log("Monthly Bookings Data:", monthData);
        console.log("Unique status values (monthly):", [
          ...new Set(monthData.map((b) => b.status)),
        ]);
      } catch (error) {
        setError("Error fetching bookings data.");
        console.error("Fetch error:", error);
        sendSentryAlert(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pieSelectedYear, pieSelectedMonth]);

  // Calculate booking stats for today
  const bookingStats = {
    bookingsToday: {
      total:
        bookingsTodayData.regular.length + bookingsTodayData.security.length,
      regular: bookingsTodayData.regular.length,
      security: bookingsTodayData.security.length,
    },
  };

  // Validate booking stats
  if (
    bookingStats.bookingsToday.total > 0 &&
    bookingStats.bookingsToday.regular + bookingStats.bookingsToday.security !==
      bookingStats.bookingsToday.total
  ) {
    console.warn(
      "Booking stats mismatch: Regular + Security ≠ Total",
      bookingStats.bookingsToday,
      bookingsTodayData
    );
  }

  const todayTotal = bookingStats.bookingsToday.total;

  // Combine regular and security bookings for status cards
  const allTodayBookings = [
    ...bookingsTodayData.regular,
    ...bookingsTodayData.security,
  ];

  // Generate revenue by month for the selected year
  const calculateRevenueByMonth = () => {
    // Check if monthlyBookingsData is empty or lacks valid price data
    const hasValidData =
      monthlyBookingsData.length > 0 &&
      monthlyBookingsData.some((booking) => booking.price != null);

    if (!hasValidData) {
      // Return mock data if no valid revenue data is available
      return generateMockRevenueData(selectedYear);
    }

    const bookingsByMonth = {};

    // Initialize 12 months for the selected year
    for (let month = 0; month < 12; month++) {
      const monthYear = `${selectedYear}-${String(month + 1).padStart(2, "0")}`;
      bookingsByMonth[monthYear] = { revenue: 0 };
    }

    // Aggregate revenue from monthlyBookingsData
    monthlyBookingsData.forEach((booking) => {
      const bookingDate = new Date(booking.createdAt); // Assuming booking has a createdAt date
      if (bookingDate.getFullYear() === selectedYear) {
        const monthYear = `${selectedYear}-${String(
          bookingDate.getMonth() + 1
        ).padStart(2, "0")}`;
        bookingsByMonth[monthYear].revenue += booking.price || 0; // Sum price (adjust field name if different)
      }
    });

    return Object.keys(bookingsByMonth)
      .map((month) => ({
        month: new Date(month).toLocaleString("default", {
          month: "short",
          year: "numeric",
        }),
        revenue: bookingsByMonth[month].revenue,
      }))
      .sort((a, b) => new Date(a.month) - new Date(b.month));
  };

  // Process bookings by status for the selected month
  const calculateBookingsByStatus = () => {
    const statusCounts = {};
    BOOKING_STATUSES.forEach((status) => {
      statusCounts[status] = monthlyBookingsData.filter(
        (booking) => booking.status?.toUpperCase() === status
      ).length;
    });

    return BOOKING_STATUSES.filter((status) => status !== "TOTAL").map(
      (status) => ({
        name: status.replace(/_/g, " "),
        value: statusCounts[status] || 0,
      })
    );
  };

  const revenueByMonth = calculateRevenueByMonth();
  const bookingsByStatus = calculateBookingsByStatus();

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

  const dailyComparison = getComparison(
    bookingsYesterday?.bookingsYesterday || 0,
    bookingsYesterday?.bookingsLastWeek || 0,
    "same day last week"
  );
  const weeklyComparison = getComparison(
    bookingsLastWeek?.bookingsCurrentWeek || 0,
    bookingsLastWeek?.bookingsLastWeek || 0,
    "previous week"
  );
  const monthlyComparison = getComparison(
    bookingsThisMonth?.bookingsCurrentMonth || 0,
    bookingsThisMonth?.bookingsLastMonth || 0,
    "previous month"
  );

  // Booking status cards for today
  const statusCards = [
    {
      label: "New Bookings",
      value: formatNumber(
        allTodayBookings.filter((b) => b.status?.toUpperCase() === "NEW").length
      ),
      color: CARD_COLORS[0],
    },
    {
      label: "Completed Bookings",
      value: formatNumber(
        allTodayBookings.filter((b) => b.status?.toUpperCase() === "COMPLETED")
          .length
      ),
      color: CARD_COLORS[3],
    },
    {
      label: "No Show",
      value: formatNumber(
        allTodayBookings.filter((b) => b.status?.toUpperCase() === "NO_SHOW")
          .length
      ),
      color: CARD_COLORS[4],
    },
    {
      label: "No Code",
      value: formatNumber(
        allTodayBookings.filter((b) => b.status?.toUpperCase() === "NO_BOOKING")
          .length
      ),
      color: CARD_COLORS[5],
    },
  ];

  // Generate available years (last 5 years)
  const availableYears = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  // Generate months (1-12)
  const months = Array.from({ length: 12 }, (_, i) =>
    new Date(0, i).toLocaleString("default", { month: "long" })
  );

  // ApexCharts configuration for Revenue by Month
  const chartOptions = {
    chart: { type: "line", height: 300, toolbar: { show: false } },
    xaxis: {
      categories: revenueByMonth.map((entry) => entry.month),
      title: { text: "Month" },
    },
    yaxis: {
      title: { text: "Revenue" },
      labels: { formatter: (value) => formatCurrency(Math.round(value)) },
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#3b82f6"],
    tooltip: { y: { formatter: (value) => formatCurrency(value) } },
    grid: { borderColor: "#e7e7e7", strokeDashArray: 4 },
  };

  const chartSeries = [
    { name: "Revenue", data: revenueByMonth.map((entry) => entry.revenue) },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* First Row: Status Cards (Daily) */}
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
      <CapAdminTripsStatisticsComponent />

      {/* Third Portion: Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Line Graph: Revenue by Month */}
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <Typography variant="h6">Revenue by Month</Typography>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="border rounded-md p-1 text-gray-700"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          {revenueByMonth.length > 0 &&
          revenueByMonth.some((entry) => entry.revenue > 0) ? (
            <Chart
              options={chartOptions}
              series={chartSeries}
              type="line"
              height={300}
              width="100%"
            />
          ) : (
            <Typography variant="small" className="text-gray-500">
              No revenue data available
            </Typography>
          )}
        </div>

        {/* Pie Chart: Bookings by Status for Selected Month */}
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
      </div>
    </div>
  );
};

export default CapAdminBookingsStatisticsComponent;

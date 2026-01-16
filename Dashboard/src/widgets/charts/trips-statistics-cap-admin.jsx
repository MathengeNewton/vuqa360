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
import { fetchTrips } from "@/apis/trips";
import sendSentryAlert from "@/utils/sentryUtil";
import Chart from "react-apexcharts";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"];

// Utility function to format numbers with commas
const formatNumber = (number) => {
  return Number(number).toLocaleString("en-US");
};

const CapAdminTripsStatisticsComponent = ({ data }) => {
  const [tripsTodayData, setTripsTodayData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Fetch today's trips
  useEffect(() => {
    const fetchTodayTrips = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const today = new Date().toISOString().slice(0, 10);
        const todayFilters = { startDate: today, endDate: today };
        const response = await fetchTrips(token, todayFilters);
        const trips = response?.data || [];
        setTripsTodayData(trips);
      } catch (error) {
        console.error("Error fetching today's trips:", error);
        sendSentryAlert(error);
        setError("Failed to fetch today's trips.");
      } finally {
        setLoading(false);
      }
    };
    fetchTodayTrips();
  }, []);

  // Calculate trip stats
  const tripStats = {
    tripsToday: {
      total: tripsTodayData.length,
      regular: tripsTodayData.filter((trip) => trip.route_type === "REGULAR")
        .length,
      security: tripsTodayData.filter((trip) => trip.route_type === "SECURITY")
        .length,
    },
  };

  if (
    tripsTodayData.length > 0 &&
    tripStats.tripsToday.regular + tripStats.tripsToday.security !==
      tripStats.tripsToday.total
  ) {
    console.warn(
      "Trip stats mismatch: Regular + Security ≠ Total",
      tripStats.tripsToday
    );
  }

  const todayTotal =
    tripsTodayData.length > 0 ? tripsTodayData.length : data?.tripsToday || 0;

  // Calculate trips by month
  const calculateTripsByMonth = () => {
    const baseTrips = data?.tripsThisMonth?.tripsCurrentMonth || 100;
    const tripsByMonth = {};

    // Initialize 12 months for the selected year
    for (let month = 0; month < 12; month++) {
      const monthYear = `${selectedYear}-${String(month + 1).padStart(2, "0")}`;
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

  // Calculate trips by type
  const calculateTripsByType = () => {
    const totalTrips = data?.tripsThisMonth?.tripsCurrentMonth || 0;
    return [
      { name: "Regular", value: Math.round(totalTrips * 0.7) },
      { name: "Security", value: Math.round(totalTrips * 0.3) },
    ].filter((entry) => entry.value > 0);
  };

  const tripsByMonth = calculateTripsByMonth();
  const tripsByType = calculateTripsByType();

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
        diff: formatNumber(diff),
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
    data?.tripsYesterday?.tripsYesterday ?? 0,
    data?.tripsYesterday?.tripsLastWeek ?? 0,
    "same day last week"
  );
  const weeklyComparison = getComparison(
    data?.tripsLastWeek?.tripsCurrentWeek ?? 0,
    data?.tripsLastWeek?.tripsLastWeek ?? 0,
    "previous week"
  );
  const monthlyComparison = getComparison(
    data?.tripsThisMonth?.tripsCurrentMonth ?? 0,
    data?.tripsThisMonth?.tripsLastMonth ?? 0,
    "previous month"
  );

  const availableYears = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  // ApexCharts configuration
  const chartOptions = {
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

  const chartSeries = [
    { name: "Trips", data: tripsByMonth.map((entry) => entry.trips) },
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
      {/* Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex flex-col justify-between h-full">
            <span className="text-md text-gray-800 dark:text-gray-400">
              Trips Today
            </span>
            <h3 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
              {formatNumber(todayTotal)}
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
                {formatNumber(data?.tripsYesterday?.tripsYesterday ?? 0)}
              </h3>
              {renderComparison(dailyComparison)}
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
                {formatNumber(data?.tripsLastWeek?.tripsCurrentWeek ?? 0)}
              </h3>
              {renderComparison(weeklyComparison)}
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
                {formatNumber(data?.tripsThisMonth?.tripsCurrentMonth ?? 0)}
              </h3>
              {renderComparison(monthlyComparison)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CapAdminTripsStatisticsComponent;

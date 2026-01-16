import React from "react";
import { Typography } from "@material-tailwind/react";
import {
  BookmarkIcon,
  CalendarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import Chart from "react-apexcharts";

const BookingsStatisticsComponent = ({ data }) => {
  const {
    bookingsToday,
    bookingsYesterday,
    bookingsLastWeek,
    bookingsThisMonth,
    bookingsLastYear,
    bookingStatistics,
  } = data;

  // Prepare data for ApexCharts
  // Prepare data for ApexCharts
  const maxBookingsValue = Math.max(
    ...(bookingsLastYear?.map((m) => m.bookings) || [0])
  );

  const chartOptions = {
    chart: {
      type: "line",
      height: 350,
      toolbar: { show: false },
    },
    xaxis: {
      categories: bookingsLastYear?.map((monthData) => monthData.month) || [],
      title: {
        text: "Month",
        style: { fontSize: "14px", fontWeight: 500 },
      },
      labels: { style: { fontSize: "12px" } },
    },
    yaxis: {
      min: 0,
      max: maxBookingsValue > 0 ? Math.ceil(maxBookingsValue * 1.2) : 2000,
      tickAmount: 6,
      title: {
        text: "Bookings",
        style: { fontSize: "14px", fontWeight: 500 },
      },
      labels: {
        formatter: (value) => value.toLocaleString(),
        style: { fontSize: "12px" },
      },
    },
    stroke: { curve: "smooth", width: 3 },
    colors: ["#4F46E5"],
    tooltip: {
      y: {
        formatter: (value) => `${value.toLocaleString()} bookings`,
      },
    },
    grid: { borderColor: "#e5e7eb" },
    responsive: [
      {
        breakpoint: 640,
        options: {
          chart: { height: 300 },
          xaxis: {
            labels: { style: { fontSize: "10px" } },
          },
          yaxis: {
            labels: { style: { fontSize: "10px" } },
          },
        },
      },
    ],
  };

  const chartSeries = [
    {
      name: "Bookings",
      data: bookingsLastYear?.map((monthData) => monthData.bookings) || [],
    },
  ];

  // Helper function to get the color based on the difference
  const getComparisonColor = (difference) => {
    if (difference > 0) return "text-green-600";
    if (difference < 0) return "text-red-500";
    return "text-gray-500";
  };

  return (
    <div className="space-y-8 p-4  bg-gray-50 rounded-xl  mx-auto">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg mr-3">
              <BookmarkIcon className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <Typography
                variant="h6"
                className="text-gray-800 font-semibold flex items-center "
              >
                Booking Metrics
              </Typography>
              {/* Date Range Flag */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-4  rounded-full font-medium">
                <span>
                  {" "}
                  From{" "}
                  {new Date().toLocaleString("en-US", {
                    month: "short",
                  })}{" "}
                  1st {new Date().getFullYear()}
                  <span className="mx-2 text-xl text-gray-800">→</span>
                  {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 shadow-sm rounded-lg p-3 sm:p-6 gap-4">
        {/* Completed */}
        <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl hover:bg-green-100 shadow-sm transition duration-300">
          <div className="flex items-center">
            <CheckCircleIcon className="h-7 w-7 text-green-600 mr-3" />
            <div>
              <Typography variant="small" className="text-gray-600 mb-1">
                Completed
              </Typography>
              <Typography variant="h5" className="font-bold text-gray-900">
                {bookingStatistics?.completedBookings?.toLocaleString() || 0}
              </Typography>
            </div>
          </div>
        </div>

        {/* Active */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl hover:bg-blue-100 shadow-sm transition duration-300">
          <div className="flex items-center">
            <ClockIcon className="h-7 w-7 text-blue-600 mr-3" />
            <div>
              <Typography variant="small" className="text-gray-600 mb-1">
                Active
              </Typography>
              <Typography variant="h5" className="font-bold text-gray-900">
                {bookingStatistics?.activeBookings?.toLocaleString() || 0}
              </Typography>
            </div>
          </div>
        </div>

        {/* Cancelled */}
        <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl hover:bg-red-100 shadow-sm transition duration-300">
          <div className="flex items-center">
            <XCircleIcon className="h-7 w-7 text-red-600 mr-3" />
            <div>
              <Typography variant="small" className="text-gray-600 mb-1">
                Cancelled
              </Typography>
              <Typography variant="h5" className="font-bold text-gray-900">
                {bookingStatistics?.cancelledBookings?.toLocaleString() || 0}
              </Typography>
            </div>
          </div>
        </div>
      </div>

      {/* Overview Grid */}
      <div className="gap-6">
        {/* Bookings Metrics Card */}
        <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6 md:p-8 transition-all duration-300 hover:shadow-lg border border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {/* Today's Bookings */}
            <div className="group flex flex-col justify-between px-4 py-2 bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between ">
                  <Typography
                    variant="small"
                    className="text-gray-600 text-sm sm:text-base font-medium"
                  >
                    Today
                  </Typography>
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors duration-300">
                    <svg
                      className="w-4 h-4 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <Typography
                  variant="h5"
                  className="font-bold text-gray-900 text-xl sm:text-2xl md:text-3xl mb-2"
                >
                  {bookingsToday?.toLocaleString() || 0}
                </Typography>
                <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full w-16 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>

            {/* Yesterday's Bookings */}
            <div className="group flex flex-col justify-between px-4 py-2 bg-gradient-to-br from-orange-50 to-red-100 border border-orange-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-red-500/5"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between ">
                  <Typography
                    variant="small"
                    className="text-gray-600 text-sm sm:text-base font-medium"
                  >
                    Yesterday
                  </Typography>
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center group-hover:bg-orange-200 transition-colors duration-300">
                    <svg
                      className="w-4 h-4 text-orange-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <Typography
                  variant="h5"
                  className="font-bold text-gray-900 text-xl sm:text-2xl md:text-3xl mb-2"
                >
                  {bookingsYesterday?.bookingsYesterday?.toLocaleString() || 0}
                </Typography>
                <Typography
                  variant="small"
                  className={`mt-1 ${getComparisonColor(
                    bookingsYesterday?.bookingsYesterday -
                      bookingsYesterday?.bookingsLastWeek
                  )} text-xs sm:text-sm font-semibold`}
                >
                  {bookingsYesterday?.bookingsYesterday -
                    bookingsYesterday?.bookingsLastWeek >
                  0
                    ? `+${
                        bookingsYesterday.bookingsYesterday -
                        bookingsYesterday.bookingsLastWeek
                      } vs last week`
                    : bookingsYesterday?.bookingsYesterday -
                        bookingsYesterday?.bookingsLastWeek <
                      0
                    ? `${
                        bookingsYesterday.bookingsLastWeek -
                        bookingsYesterday.bookingsYesterday
                      } less vs last week`
                    : "Same as last week"}
                </Typography>
                <div
                  className={`h-1 rounded-full mt-2 w-16 transition-all duration-300 ${
                    bookingsYesterday?.bookingsYesterday -
                      bookingsYesterday?.bookingsLastWeek >
                    0
                      ? "bg-gradient-to-r from-green-400 to-emerald-500"
                      : bookingsYesterday?.bookingsYesterday -
                          bookingsYesterday?.bookingsLastWeek <
                        0
                      ? "bg-gradient-to-r from-red-400 to-rose-500"
                      : "bg-gradient-to-r from-gray-400 to-gray-500"
                  } opacity-0 group-hover:opacity-100`}
                ></div>
              </div>
            </div>

            {/* This Week */}
            <div className="group flex flex-col justify-between px-4 py-2 bg-gradient-to-br from-green-50 to-emerald-100 border border-green-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-emerald-500/5"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between ">
                  <Typography
                    variant="small"
                    className="text-gray-600 text-sm sm:text-base font-medium"
                  >
                    This Week
                  </Typography>
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-200 transition-colors duration-300">
                    <svg
                      className="w-4 h-4 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                </div>
                <Typography
                  variant="h5"
                  className="font-bold text-gray-900 text-xl sm:text-2xl md:text-3xl mb-2"
                >
                  {bookingsLastWeek?.bookingsCurrentWeek?.toLocaleString() || 0}
                </Typography>
                <Typography
                  variant="small"
                  className={`mt-1 ${getComparisonColor(
                    bookingsLastWeek?.bookingsCurrentWeek -
                      bookingsLastWeek?.bookingsLastWeek
                  )} text-xs sm:text-sm font-semibold`}
                >
                  {bookingsLastWeek?.bookingsCurrentWeek -
                    bookingsLastWeek?.bookingsLastWeek >
                  0
                    ? `+${
                        bookingsLastWeek.bookingsCurrentWeek -
                        bookingsLastWeek.bookingsLastWeek
                      } vs last week`
                    : bookingsLastWeek?.bookingsCurrentWeek -
                        bookingsLastWeek?.bookingsLastWeek <
                      0
                    ? `${
                        bookingsLastWeek.bookingsLastWeek -
                        bookingsLastWeek.bookingsCurrentWeek
                      } less vs last week`
                    : "Same as last week"}
                </Typography>
                <div
                  className={`h-1 rounded-full mt-2 w-16 transition-all duration-300 ${
                    bookingsLastWeek?.bookingsCurrentWeek -
                      bookingsLastWeek?.bookingsLastWeek >
                    0
                      ? "bg-gradient-to-r from-green-400 to-emerald-500"
                      : bookingsLastWeek?.bookingsCurrentWeek -
                          bookingsLastWeek?.bookingsLastWeek <
                        0
                      ? "bg-gradient-to-r from-red-400 to-rose-500"
                      : "bg-gradient-to-r from-gray-400 to-gray-500"
                  } opacity-0 group-hover:opacity-100`}
                ></div>
              </div>
            </div>

            {/* This Month */}
            <div className="group flex flex-col justify-between px-4 py-2 bg-gradient-to-br from-purple-50 to-violet-100 border border-purple-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-violet-500/5"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <Typography
                    variant="small"
                    className="text-gray-600 text-sm sm:text-base font-medium"
                  >
                    This Month
                  </Typography>
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center group-hover:bg-purple-200 transition-colors duration-300">
                    <svg
                      className="w-4 h-4 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <Typography
                  variant="h5"
                  className="font-bold text-gray-900 text-xl sm:text-2xl md:text-3xl mb-2"
                >
                  {bookingsThisMonth?.bookingsCurrentMonth?.toLocaleString() ||
                    0}
                </Typography>
                <Typography
                  variant="small"
                  className={`mt-1 ${getComparisonColor(
                    bookingsThisMonth?.bookingsCurrentMonth -
                      bookingsThisMonth?.bookingsLastMonth
                  )} text-xs sm:text-sm font-semibold`}
                >
                  {bookingsThisMonth?.bookingsCurrentMonth -
                    bookingsThisMonth?.bookingsLastMonth >
                  0
                    ? `+${
                        bookingsThisMonth.bookingsCurrentMonth -
                        bookingsThisMonth.bookingsLastMonth
                      } vs last month`
                    : bookingsThisMonth?.bookingsCurrentMonth -
                        bookingsThisMonth?.bookingsLastMonth <
                      0
                    ? `${
                        bookingsThisMonth.bookingsLastMonth -
                        bookingsThisMonth.bookingsCurrentMonth
                      } less vs last month`
                    : "Same as last month"}
                </Typography>
                <div
                  className={`h-1 rounded-full mt-2 w-16 transition-all duration-300 ${
                    bookingsThisMonth?.bookingsCurrentMonth -
                      bookingsThisMonth?.bookingsLastMonth >
                    0
                      ? "bg-gradient-to-r from-green-400 to-emerald-500"
                      : bookingsThisMonth?.bookingsCurrentMonth -
                          bookingsThisMonth?.bookingsLastMonth <
                        0
                      ? "bg-gradient-to-r from-red-400 to-rose-500"
                      : "bg-gradient-to-r from-gray-400 to-gray-500"
                  } opacity-0 group-hover:opacity-100`}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Statistics Layout - Compact and Well-Structured */}

      {/* Last Year Bookings Chart - Full Width */}
      <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6 md:p-8 transition-all duration-300 hover:shadow-lg border border-gray-100">
        <div className="flex items-center mb-6">
          <Typography
            variant="h6"
            className="text-gray-800 font-semibold flex items-center"
          >
            <ArrowTrendingUpIcon className="h-6 w-6 mr-2 text-indigo-600" />
            Bookings Over the Last Year
          </Typography>
        </div>

        {bookingsLastYear?.length ? (
          <Chart
            options={chartOptions}
            series={chartSeries}
            type="line"
            height={350}
            className="w-full"
          />
        ) : (
          <div className="text-center py-4">
            <Typography
              variant="small"
              className="text-gray-500 text-sm sm:text-base"
            >
              No data available
            </Typography>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsStatisticsComponent;

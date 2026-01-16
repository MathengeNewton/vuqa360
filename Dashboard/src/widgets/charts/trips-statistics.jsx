import React from "react";
import { Typography, Card } from "@material-tailwind/react";
import {
  TruckIcon,
  CalendarIcon,
  ChartBarIcon,
  UserGroupIcon,
  MapIcon,
  ArrowTrendingUpIcon,
  StarIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

const TripsStatisticsComponent = ({ data }) => {
  const getComparisonColor = (difference) => {
    if (difference > 0) return "text-green-600";
    if (difference < 0) return "text-red-500";
    return "text-gray-500";
  };

  const kmCurrent =
    data?.driverReports?.movementOfKilometers?.currentMonth || 0;
  const kmPrevious =
    data?.driverReports?.movementOfKilometers?.previousMonth || 0;
  const kmDifference = kmCurrent - kmPrevious;
  const kmMax = Math.max(kmCurrent, kmPrevious, 1); // Avoid division by zero

  return (
    <div className="space-y-8 p-4 sm:p-6 bg-gray-50 rounded-xl max-w-full mx-auto">
      {/* Fleet Overview - Improved Alignment */}
      <Card className="rounded-xl shadow-md p-4 border border-gray-100 bg-white hover:shadow-lg transition-all duration-300">
        <Typography
          variant="h6"
          className="text-gray-800 font-semibold  flex items-center"
        >
          <UserGroupIcon className="h-6 w-6 mr-2 text-indigo-600" />
          Fleet Overview
        </Typography>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: <UsersIcon className="h-6 w-6 text-blue-600" />,
              label: "Drivers",
              value: data?.driversCount?.toLocaleString() || "-",
            },
            {
              icon: <UserGroupIcon className="h-6 w-6 text-indigo-600" />,
              label: "Passengers",
              value: data?.passengersCount?.toLocaleString() || "-",
            },
            {
              icon: <TruckIcon className="h-6 w-6 text-green-600" />,
              label: "Vehicles",
              value: data?.vehiclesCount || "-",
            },
            {
              icon: <MapIcon className="h-6 w-6 text-purple-600" />,
              label: "Routes",
              value: data?.routesCount || "-",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="flex flex-col items-start p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center mb-2">
                {item.icon}
                <Typography
                  variant="small"
                  className="ml-3 text-gray-700 font-medium"
                >
                  {item.label}
                </Typography>
              </div>
              <Typography variant="h5" className="text-gray-900 font-bold">
                {item.value}
              </Typography>
            </div>
          ))}
        </div>
      </Card>

      {/* Trip Metrics */}
      <Card className="rounded-xl shadow-md p-4 sm:p-6 border border-gray-100 bg-white hover:shadow-lg transition-all duration-300">
        <Typography
          variant="h6"
          className="text-gray-800 font-semibold mb-6 flex items-center"
        >
          <TruckIcon className="h-6 w-6 mr-2 text-indigo-600" />
          Trip Metrics
        </Typography>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Trips */}
          <div className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition duration-300">
            <div className="flex-shrink-0 mr-4">
              <CalendarIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <Typography variant="small" className="text-gray-600 mb-1">
                Today
              </Typography>
              <Typography variant="h5" className="text-gray-900 font-bold">
                {data?.tripsToday || 0}
              </Typography>
            </div>
          </div>

          {/* Yesterday's Trips */}
          <div className="flex items-center p-4 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition duration-300">
            <div className="flex-shrink-0 mr-4">
              <CalendarIcon className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="flex-grow">
              <Typography variant="small" className="text-gray-600 mb-1">
                Yesterday
              </Typography>
              <Typography variant="h5" className="text-gray-900 font-bold">
                {data?.tripsYesterday?.tripsYesterday || 0}
              </Typography>
              <Typography
                variant="small"
                className={`mt-1 ${getComparisonColor(
                  (data?.tripsYesterday?.tripsYesterday || 0) -
                    (data?.tripsYesterday?.tripsLastWeek || 0)
                )}`}
              >
                {(data?.tripsYesterday?.tripsYesterday || 0) -
                  (data?.tripsYesterday?.tripsLastWeek || 0) >
                0
                  ? `+${
                      (data?.tripsYesterday?.tripsYesterday || 0) -
                      (data?.tripsYesterday?.tripsLastWeek || 0)
                    } vs last week`
                  : (data?.tripsYesterday?.tripsYesterday || 0) -
                      (data?.tripsYesterday?.tripsLastWeek || 0) <
                    0
                  ? `${
                      (data?.tripsYesterday?.tripsLastWeek || 0) -
                      (data?.tripsYesterday?.tripsYesterday || 0)
                    } less vs last week`
                  : "Same as last week"}
              </Typography>
            </div>
          </div>

          {/* This Week */}
          <div className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition duration-300">
            <div className="flex-shrink-0 mr-4">
              <ChartBarIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex-grow">
              <Typography variant="small" className="text-gray-600 mb-1">
                This Week
              </Typography>
              <Typography variant="h5" className="text-gray-900 font-bold">
                {data?.tripsLastWeek?.tripsCurrentWeek || 0}
              </Typography>
              <Typography
                variant="small"
                className={`mt-1 ${getComparisonColor(
                  (data?.tripsLastWeek?.tripsCurrentWeek || 0) -
                    (data?.tripsLastWeek?.tripsLastWeek || 0)
                )}`}
              >
                {(data?.tripsLastWeek?.tripsCurrentWeek || 0) -
                  (data?.tripsLastWeek?.tripsLastWeek || 0) >
                0
                  ? `+${
                      (data?.tripsLastWeek?.tripsCurrentWeek || 0) -
                      (data?.tripsLastWeek?.tripsLastWeek || 0)
                    } vs last week`
                  : (data?.tripsLastWeek?.tripsCurrentWeek || 0) -
                      (data?.tripsLastWeek?.tripsLastWeek || 0) <
                    0
                  ? `${
                      (data?.tripsLastWeek?.tripsLastWeek || 0) -
                      (data?.tripsLastWeek?.tripsCurrentWeek || 0)
                    } less vs last week`
                  : "Same as last week"}
              </Typography>
            </div>
          </div>

          {/* This Month */}
          <div className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition duration-300">
            <div className="flex-shrink-0 mr-4">
              <ChartBarIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="flex-grow">
              <Typography variant="small" className="text-gray-600 mb-1">
                This Month
              </Typography>
              <Typography variant="h5" className="text-gray-900 font-bold">
                {data?.tripsThisMonth?.tripsCurrentMonth || 0}
              </Typography>
              <Typography
                variant="small"
                className={`mt-1 ${getComparisonColor(
                  (data?.tripsThisMonth?.tripsCurrentMonth || 0) -
                    (data?.tripsThisMonth?.tripsLastMonth || 0)
                )}`}
              >
                {(data?.tripsThisMonth?.tripsCurrentMonth || 0) -
                  (data?.tripsThisMonth?.tripsLastMonth || 0) >
                0
                  ? `+${
                      (data?.tripsThisMonth?.tripsCurrentMonth || 0) -
                      (data?.tripsThisMonth?.tripsLastMonth || 0)
                    } vs last month`
                  : (data?.tripsThisMonth?.tripsCurrentMonth || 0) -
                      (data?.tripsThisMonth?.tripsLastMonth || 0) <
                    0
                  ? `${
                      (data?.tripsThisMonth?.tripsLastMonth || 0) -
                      (data?.tripsThisMonth?.tripsCurrentMonth || 0)
                    } less vs last month`
                  : "Same as last month"}
              </Typography>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default TripsStatisticsComponent;

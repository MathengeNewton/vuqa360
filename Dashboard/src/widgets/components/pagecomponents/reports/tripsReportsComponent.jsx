import React, { useEffect, useState } from "react";
import { Card, CardBody, Typography, Spinner } from "@material-tailwind/react";
import {
  TruckIcon,
  CurrencyDollarIcon,
  ClipboardDocumentCheckIcon,
  UserGroupIcon,
  XCircleIcon,
  MapIcon,
  QrCodeIcon,
} from "@heroicons/react/24/outline";
import TripsReportsTable from "@/widgets/components/pagecomponents/trips/tripsReportsTable";
import CapAdminTripFilters from "@/widgets/components/pagecomponents/trips/capAdminTripFilters";
import { fetchTripReportsData } from "@/apis/reports";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
const userData = JSON.parse(localStorage.getItem("userDetails"));

export function TripsReportComponent() {
  const [trips, setTrips] = useState([]);
  const [tripStats, setTripStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filteredTrips, setFilteredTrips] = useState([]);

  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: "", type: "" });
      setLoading(true);
      const token = localStorage.getItem("token");
      const data = await fetchTripReportsData(token, filters);
      if (data) {
        const tripsData = data.data || [];
        setTrips(tripsData);
        setFilteredTrips(tripsData);
        updateStats(data.statistics);
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message: "We are having trouble fetching trips data. Try again.",
          type: "error",
        });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("[annoying bug test]", error);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching trips data. Try again.",
        type: "error",
      });
    }
  };

  const updateStats = (statistics) => {
    const stats = [
      {
        label: "Total Trips",
        value: Number(statistics.totalTrips || 0).toLocaleString(),
        color: "purple",
      },
      {
        label: "Total Revenue",
        value: `KES ${Number(statistics.totalCost || 0).toLocaleString()}`,
        color: "blue",
      },
      {
        label: "Total Reservations",
        value: Number(statistics.totalReservations || 0).toLocaleString(),
        color: "purple",
      },
      {
        label: "OnBoard",
        value: Number(statistics.totalOnBoard || 0).toLocaleString(),
        color: "purple",
      },
      {
        label: "NoShows",
        value: Number(statistics.totalNoShows || 0).toLocaleString(),
        color: "purple",
      },
      {
        label: "Total Distance (KM)",
        value: Number(statistics.totalDistance || 0).toLocaleString(),
        color: "blue",
      },
      {
        label: "No Code Bookings",
        value: Number(statistics.totalNoCodeBookings || 0).toLocaleString(),
        color: "red",
      },
    ];

    setTripStats({
      stats,
      totalTrips: statistics.totalTrips || 0,
      totalCost: statistics.totalCost || 0,
      totalDistance: statistics.totalDistance || 0,
      totalReservations: statistics.totalReservations || 0,
      totalOnBoard: statistics.totalOnBoard || 0,
      totalNoShows: statistics.totalNoShows || 0,
      totalNoCodeBookings: statistics.totalNoCodeBookings || 0,
    });
  };

  const handleApplyFilters = (filters) => {
    console.log("Filters before fetchTripReportsData:", filters);
    fetchData(filters);
  };

  useEffect(() => {
    fetchData({});
  }, []);

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardBody className="px-6 pt-0 pb-2">
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <Spinner className="h-8 w-8" />
            </div>
          ) : null}
          {alert.status ? (
            <div className="w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}
          <CapAdminTripFilters
            userData={userData}
            onApplyFilters={handleApplyFilters}
            trips={trips}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Total Trips */}
            <div className="flex items-center p-4 bg-purple-50 border border-purple-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-purple-200 rounded-lg">
                <TruckIcon className="h-5 w-5 text-purple-700" />
              </div>
              <div className="ml-3">
                <Typography
                  variant="h5"
                  color="purple"
                  className="leading-tight"
                >
                  {Number(tripStats?.totalTrips || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-purple-700 font-medium"
                >
                  Trips
                </Typography>
              </div>
            </div>
            {/* Distance */}
            <div className="flex items-center p-4 bg-teal-50 border border-teal-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-teal-200 rounded-lg">
                <MapIcon className="h-5 w-5 text-teal-700" />
              </div>
              <div className="ml-3">
                <Typography variant="h5" color="teal" className="leading-tight">
                  {Number(tripStats?.totalDistance || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-teal-700 font-medium"
                >
                  Distance (KM)
                </Typography>
              </div>
            </div>
            {/* Total Revenue */}
            <div className="flex items-center p-4 bg-blue-50 border border-blue-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-blue-200 rounded-lg">
                <CurrencyDollarIcon className="h-5 w-5 text-blue-700" />
              </div>
              <div className="ml-3">
                <Typography variant="h5" color="blue" className="leading-tight">
                  KES {Number(tripStats?.totalCost || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-blue-700 font-medium"
                >
                  Expenditure
                </Typography>
              </div>
            </div>
            {/* Reservations */}
            <div className="flex items-center p-4 bg-green-50 border border-emerald-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-green-200 rounded-lg">
                <ClipboardDocumentCheckIcon className="h-5 w-5 text-green-700" />
              </div>
              <div className="ml-3">
                <Typography
                  variant="h5"
                  color="green"
                  className="leading-tight"
                >
                  {Number(tripStats?.totalReservations || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-emerald-700 font-medium"
                >
                  Reservations
                </Typography>
              </div>
            </div>
            {/* On Board */}
            <div className="flex items-center p-4 bg-indigo-50 border border-indigo-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-indigo-200 rounded-lg">
                <UserGroupIcon className="h-5 w-5 text-indigo-700" />
              </div>
              <div className="ml-3">
                <Typography
                  variant="h5"
                  color="indigo"
                  className="leading-tight"
                >
                  {Number(tripStats?.totalOnBoard || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-indigo-700 font-medium"
                >
                  On Board
                </Typography>
              </div>
            </div>
            {/* No Shows */}
            <div className="flex items-center p-4 bg-red-50 border border-rose-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-red-200 rounded-lg">
                <XCircleIcon className="h-5 w-5 text-red-700" />
              </div>
              <div className="ml-3">
                <Typography variant="h5" color="red" className="leading-tight">
                  {Number(tripStats?.totalNoShows || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-red-700 font-medium"
                >
                  No Shows
                </Typography>
              </div>
            </div>
            {/* No Code Bookings */}
            <div className="flex items-center p-4 bg-orange-50 border border-orange-100 rounded-xl hover:shadow-md transition-all duration-200">
              <div className="p-2 bg-orange-200 rounded-lg">
                <QrCodeIcon className="h-5 w-5 text-orange-700" />
              </div>
              <div className="ml-3">
                <Typography
                  variant="h5"
                  color="orange"
                  className="leading-tight"
                >
                  {Number(tripStats?.totalNoCodeBookings || 0).toLocaleString()}
                </Typography>
                <Typography
                  variant="small"
                  className="text-orange-700 font-medium"
                >
                  No Code
                </Typography>
              </div>
            </div>
          </div>
          <div className="overflow-x-scroll">
            <TripsReportsTable trips={filteredTrips} statistics={tripStats} />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export default TripsReportComponent;

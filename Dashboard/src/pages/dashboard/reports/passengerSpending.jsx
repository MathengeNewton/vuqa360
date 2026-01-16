import React, { useEffect, useState, useMemo } from "react";
import {
  Card,
  CardBody,
  Typography,
  Spinner,
  Button,
} from "@material-tailwind/react";
import {
  UsersIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  TicketIcon,
} from "@heroicons/react/24/outline";
import CapAdminPassengerSpendingReportFilters from "@/widgets/components/pagecomponents/trips/capAdminSpendingReoprtsFilters";
import { fetchPassengerReportsData } from "@/apis/reports";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import * as XLSX from "xlsx";

const userData = JSON.parse(localStorage.getItem("userDetails") || "{}");

export function PassengerSpendingReportComponent() {
  const [trips, setTrips] = useState([]);
  const [agencies, setAgencies] = useState([]);
  const [tripStats, setTripStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [currentFilters, setCurrentFilters] = useState({});

  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: "", type: "" });
      setLoading(true);
      const token = localStorage.getItem("token");
      const data = await fetchPassengerReportsData(token, filters);
      if (data) {
        const tripsData = data.data || [];
        setTrips(tripsData);
        updateStats(data.statistics);
        setAgencies(
          Array.from(
            new Set(tripsData.map((t) => t.Agency).filter(Boolean))
          ).sort()
        );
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
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching trips data. Try again.",
        type: "error",
      });
    }
  };

  const updateStats = (statistics) => {
    setTripStats({
      totalTrips: statistics.totalTrips || 0,
      totalCost: statistics.totalCost || 0,
      totalDistance: statistics.totalDistance || 0,
      totalReservations: statistics.totalReservations || 0,
      totalOnBoard: statistics.totalOnBoard || 0,
      totalNoShows: statistics.totalNoShows || 0,
      totalNoBooking: statistics.totalNoBooking || 0,
    });
  };

  const handleApplyFilters = (filters) => {
    setCurrentFilters(filters);
    const backendFilters = {
      ...filters,
      agency: undefined,
      searchQuery: undefined,
    };
    fetchData(backendFilters);
  };

  useEffect(() => {
    fetchData({
      clientId: userData?.agencyId,
    });
  }, []);

  useEffect(() => {
    let temp = [...trips];
    const { searchQuery, agency } = currentFilters;

    // Apply search first (frontend)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      temp = temp.filter(
        (t) =>
          t.PassengerName.toLowerCase().includes(q) || t.IndexNo.includes(q)
      );
    }

    // Apply agency last (frontend)
    if (agency) {
      temp = temp.filter((t) => t.Agency === agency);
    }

    setFilteredTrips(temp);
  }, [trips, currentFilters]);

  const completedCount = filteredTrips.reduce(
    (sum, t) => sum + (t.Completed || 0),
    0
  );
  const noshowCount = filteredTrips.reduce(
    (sum, t) => sum + (t.Noshow || 0),
    0
  );
  const noBookingCount = filteredTrips.reduce(
    (sum, t) => sum + (t.NoBooking || 0),
    0
  );
  const totalReservations = completedCount + noshowCount + noBookingCount;
  const passengerCount = filteredTrips.length;

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const summaryData = [
        ["Passenger Spending Report Summary"],
        [""],
        ["Metric", "Value"],
        ["Total Reservations", totalReservations],
        ["Total Passengers", passengerCount],
        ["Total Completed Trips", completedCount],
        ["Total No-Shows", noshowCount],
        ["Total No-Booking", noBookingCount],
        [
          "Total Expenditure",
          `KES ${Number(tripStats.totalCost || 0).toLocaleString()}`,
        ],
        [
          "Total Distance (KM)",
          Number(tripStats.totalDistance || 0).toLocaleString(),
        ],
        [""],
        ["Generated on:", new Date().toLocaleString()],
      ];

      const passengerData = [
        ["Passenger Details"],
        [""],
        [
          "Passenger Name",
          "Index No",
          "Contract Expiry",
          "Client",
          "Completed",
          "No-Show",
          "No-Booking",
          "Total",
        ],
      ];

      filteredTrips.forEach((row) => {
        passengerData.push([
          row.PassengerName,
          row.IndexNo,
          row.contractExpiry,
          row.Agency,
          row.Completed || 0,
          row.Noshow || 0,
          row.NoBooking || 0,
          (row.Completed || 0) + (row.Noshow || 0) + (row.NoBooking || 0),
        ]);
      });

      passengerData.push(["", "", "", "", "", "", "", ""]);
      passengerData.push([
        "TOTAL",
        "",
        "",
        "",
        completedCount,
        noshowCount,
        noBookingCount,
        totalReservations,
      ]);

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      const passengerSheet = XLSX.utils.aoa_to_sheet(passengerData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");
      XLSX.utils.book_append_sheet(
        workbook,
        passengerSheet,
        "Passenger Details"
      );

      const timestamp = new Date().toISOString().split("T")[0];
      const filename = `Passenger_Spending_Report_${timestamp}.xlsx`;
      XLSX.writeFile(workbook, filename);

      setAlert({
        status: true,
        message: "Excel file exported successfully!",
        type: "success",
      });
    } catch (error) {
      console.error("Export error:", error);
      setAlert({
        status: true,
        message: "Failed to export Excel file. Please try again.",
        type: "error",
      });
    }
  };

  const tableRows = filteredTrips.map((row, idx) => (
    <tr key={idx} className="border-b">
      <td className="py-1 px-2 whitespace-nowrap">{row.PassengerName}</td>
      <td className="py-1 px-2 whitespace-nowrap">{row.IndexNo}</td>
      <td className="py-1 px-2 whitespace-nowrap">{row.contractExpiry}</td>
      <td className="py-1 px-2 whitespace-nowrap">{row.Agency}</td>
      <td className="py-1 px-2 text-right">{row.Completed || 0}</td>
      <td className="py-1 px-2 text-right">{row.Noshow || 0}</td>
      <td className="py-1 px-2 text-right">{row.NoBooking || 0}</td>
      <td className="py-1 px-2 text-right font-bold">
        {(row.Completed || 0) + (row.Noshow || 0) + (row.NoBooking || 0)}
      </td>
    </tr>
  ));

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardBody className="px-6 pt-0 pb-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
            </div>
          ) : null}
          {alert.status ? (
            <div className="w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}

          <div className="mb-4 px-4">
            <div className="bg-[#212121] rounded-lg overflow-visible relative z-50">
              <CapAdminPassengerSpendingReportFilters
                userData={userData}
                onApplyFilters={handleApplyFilters}
                agencies={agencies}
              />
            </div>
            <div className="mt-4 flex justify-end">
              <Button
                onClick={exportToExcel}
                disabled={loading || filteredTrips.length === 0}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                size="sm"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Export to Excel
              </Button>
            </div>
          </div>

          {/* Updated Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 shadow-md hover:shadow-lg transition-shadow duration-300">
              <CardBody className="flex items-center p-4">
                <TicketIcon className="w-10 h-10 text-purple-600 mr-4" />
                <div>
                  <Typography
                    variant="small"
                    className="font-medium text-purple-600 uppercase"
                  >
                    Total Reservations
                  </Typography>
                  <Typography
                    variant="h4"
                    className="font-bold text-purple-800"
                  >
                    {totalReservations.toLocaleString()}
                  </Typography>
                </div>
              </CardBody>
            </Card>
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 shadow-md hover:shadow-lg transition-shadow duration-300">
              <CardBody className="flex items-center p-4">
                <UsersIcon className="w-10 h-10 text-blue-600 mr-4" />
                <div>
                  <Typography
                    variant="small"
                    className="font-medium text-blue-600 uppercase"
                  >
                    Passengers
                  </Typography>
                  <Typography variant="h4" className="font-bold text-blue-800">
                    {passengerCount.toLocaleString()}
                  </Typography>
                </div>
              </CardBody>
            </Card>
            <Card className="bg-gradient-to-br from-green-50 to-green-100 shadow-md hover:shadow-lg transition-shadow duration-300">
              <CardBody className="flex items-center p-4">
                <MapPinIcon className="w-10 h-10 text-green-600 mr-4" />
                <div>
                  <Typography
                    variant="small"
                    className="font-medium text-green-600 uppercase"
                  >
                    Total Trips
                  </Typography>
                  <Typography variant="h4" className="font-bold text-green-800">
                    {tripStats.totalTrips?.toLocaleString() || 0}
                  </Typography>
                </div>
              </CardBody>
            </Card>
            <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 shadow-md hover:shadow-lg transition-shadow duration-300">
              <CardBody className="flex items-center p-4">
                <CurrencyDollarIcon className="w-10 h-10 text-indigo-600 mr-4" />
                <div>
                  <Typography
                    variant="small"
                    className="font-medium text-indigo-600 uppercase"
                  >
                    Total Expenditure
                  </Typography>
                  <Typography
                    variant="h4"
                    className="font-bold text-indigo-800"
                  >
                    KES {Number(tripStats.totalCost || 0).toLocaleString()}
                  </Typography>
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Table */}
          <div className="overflow-x-auto max-h-[400px] border rounded-lg bg-white">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 bg-gray-100 z-10">
                <tr>
                  <th className="py-2 px-2 text-left">Passenger Name</th>
                  <th className="py-2 px-2 text-left">Index No</th>
                  <th className="py-2 px-2 text-left">Contract Expiry Date</th>
                  <th className="py-2 px-2 text-left">Clients</th>
                  <th className="py-2 px-2 text-right">Completed</th>
                  <th className="py-2 px-2 text-right">Noshow</th>
                  <th className="py-2 px-2 text-right">NoBooking</th>
                  <th className="py-2 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {tableRows}
                <tr className="font-bold border-t bg-gray-50 sticky bottom-0">
                  <td className="py-2 px-2 text-left">Total</td>
                  <td className="py-2 px-2 text-right"></td>
                  <td className="py-2 px-2 text-right"></td>
                  <td className="py-2 px-2 text-right"></td>
                  <td className="py-2 px-2 text-right">
                    {completedCount.toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-right">
                    {noshowCount.toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-right">
                    {noBookingCount.toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-right">
                    {totalReservations.toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
export default PassengerSpendingReportComponent;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDriverReportsData } from "@/apis/reports";
import * as XLSX from "xlsx";

const Card = ({ children, className, ...props }) => (
  <div className={`bg-white rounded-lg shadow ${className}`} {...props}>
    {children}
  </div>
);
const CardBody = ({ children, className, ...props }) => (
  <div className={`p-4 ${className}`} {...props}>
    {children}
  </div>
);
const Typography = ({ children, variant, color, as, className, ...props }) => {
  const Tag = as || (variant === "h4" || variant === "h5" ? variant : "p");
  return (
    <Tag
      className={`${color ? `text-${color}-500` : ""} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
};
const Spinner = (props) => (
  <div
    {...props}
    className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"
  ></div>
);
const Button = ({ children, className, ...props }) => (
  <button
    className={`px-4 py-2 rounded-md font-semibold text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-50 ${className}`}
    {...props}
  >
    {children}
  </button>
);
const Input = ({ label, ...props }) => (
  <div>
    <label className="text-sm font-medium text-gray-500">{label}</label>
    <input
      {...props}
      className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
    />
  </div>
);

// Mocking Heroicons
const UsersIcon = (props) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.184-1.268-.5-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.184-1.268.5-1.857m0 0a5.002 5.002 0 019 0m0 0a5 5 0 00-9 0m9 0a5.002 5.002 0 01-9 0"
    />
  </svg>
);
const MapPinIcon = (props) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);
const ClockIcon = (props) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const TruckIcon = (props) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h8a1 1 0 001-1z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 16h2l2 2v-8a1 1 0 00-1-1h-3v5"
    />
  </svg>
);
const ArrowDownTrayIcon = (props) => (
  <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
    />
  </svg>
);

// Mock for Sentry
const sendSentryAlert = (error) =>
  console.error("Sentry Alert (Mocked):", error);

// Mock for General Alert Component from "@/widgets/alerts/general"
const GeneralAlert = ({ props }) => {
  if (!props.status) return null;
  const color = props.type === "error" ? "red" : "green";
  return (
    <div
      className={`p-4 mb-4 text-sm text-${color}-700 bg-${color}-100 rounded-lg`}
    >
      {props.message}
    </div>
  );
};

// Mock for Filter Component from "@/widgets/components/pagecomponents/reports/DriverReportFilters"
const DriverReportFilters = ({ filters, onFilterChange, onApplyFilters }) => (
  <div className="p-4 rounded-lg bg-white shadow-sm border border-gray-200">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <Input
        type="date"
        name="startDate"
        label="Start Date"
        value={filters.startDate}
        onChange={onFilterChange}
      />
      <Input
        type="date"
        name="endDate"
        label="End Date"
        value={filters.endDate}
        onChange={onFilterChange}
      />
      <Input
        name="searchQuery"
        label="Driver or Vehicle"
        placeholder="e.g., John Doe or KDA 001A"
        value={filters.searchQuery}
        onChange={onFilterChange}
      />
      <Button onClick={onApplyFilters}>Apply Filters</Button>
    </div>
  </div>
);

// Mock for Luxon from "luxon"
const DateTime = {
  fromISO: (iso) => ({ toFormat: (format) => new Date(iso).toLocaleString() }),
  now: () => ({ toFormat: (format) => new Date().toLocaleString() }),
};

// --- HELPERS ---
const formatDateTime = (isoString) => {
  if (!isoString) return "N/A";
  return new Date(isoString).toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};
const formatNumber = (num) => Number(num || 0).toLocaleString();

// --- MAIN COMPONENT ---
export function DriverReportComponent() {
  const [reports, setReports] = useState([]);
  const [reportStats, setReportStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    searchQuery: "", // For driver or vehicle
  });

  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: "", type: "" });
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetchDriverReportsData(token, filters);
      if (response?.success) {
        const reportData = response.data || [];
        setReports(reportData);
        calculateStats(reportData);
      } else {
        throw new Error(response?.message || "Failed to fetch driver reports.");
      }
    } catch (error) {
      sendSentryAlert(error);
      setAlert({ status: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchData(filters);
  };

  const calculateStats = (data) => {
    const stats = data.reduce(
      (acc, report) => {
        acc.totalDispatches += 1;
        acc.totalDistance += report.distance || 0;
        acc.totalOnboard += report.pass_onboard || 0;
        acc.totalNoShows += report.pass_noshow || 0;
        return acc;
      },
      { totalDispatches: 0, totalDistance: 0, totalOnboard: 0, totalNoShows: 0 }
    );
    setReportStats(stats);
  };

  const exportToExcel = () => {
    if (!reports || reports.length === 0) return;

    // data for Excel
    const data = [
      [
        "Route",
        "Vehicle",
        "Driver",
        "Trip Start",
        "Trip End",
        "Distance",
        "Booked",
        "Onboard",
        "No-Show",
      ],
      ...reports.map((r) => [
        `${r.route?.start_point} to ${r.route?.end_point}`,
        r.vehicle?.registration,
        r.driver?.username,
        formatDateTime(r.tripStart),
        formatDateTime(r.tripEnd),
        r.distance,
        r.pass_booked,
        r.pass_onboard,
        r.pass_noshow,
      ]),
    ];

    // Create worksheet & workbook
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Driver Reports");

    // Export
    XLSX.writeFile(wb, "Driver_Report.xlsx");
  };

  useEffect(() => {
    fetchData(filters);
  }, []);

  const tableRows = reports.map((row) => (
    <tr key={row.id} className="border-b hover:bg-gray-50">
      <td className="py-3 px-4">{`${row.route?.start_point} to ${row.route?.end_point}`}</td>
      <td className="py-3 px-4">{row.vehicle?.registration}</td>
      <td className="py-3 px-4">{row.driver?.username}</td>
      <td className="py-3 px-4 whitespace-nowrap">
        {formatDateTime(row.tripStart)}
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        {formatDateTime(row.tripEnd)}
      </td>
      <td className="py-3 px-4 text-right">{formatNumber(row.distance)} km</td>
      <td className="py-3 px-4 text-right">{formatNumber(row.pass_booked)}</td>
      <td className="py-3 px-4 text-right">{formatNumber(row.pass_onboard)}</td>
      <td className="py-3 px-4 text-right">{formatNumber(row.pass_noshow)}</td>
    </tr>
  ));

  return (
    <div className="mt-12 mb-8 flex flex-col gap-8 p-4 md:p-6 bg-gray-50">
      <div className="flex justify-between items-center">
        <Typography variant="h4" className="font-bold text-gray-800">
          Driver Performance Report
        </Typography>
      </div>

      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4 items-start">
          <div className="flex-grow w-full">
            <DriverReportFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onApplyFilters={handleApplyFilters}
            />
          </div>
          <div className="flex-shrink-0 w-full md:w-auto pt-2 md:pt-0 self-end">
            <Button
              onClick={exportToExcel}
              disabled={loading || reports.length === 0}
              className="bg-green-500 hover:bg-green-600 w-full flex items-center justify-center gap-2"
            >
              <ArrowDownTrayIcon className="h-5 w-5" />
              Export to Excel
            </Button>
          </div>
        </div>
      </Card>

      {alert.status && (
        <div className="w-full">
          <GeneralAlert props={{ ...alert, setAlert }} />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={TruckIcon}
          title="Total Dispatches"
          value={formatNumber(reportStats.totalDispatches)}
          color="blue"
        />
        <MetricCard
          icon={MapPinIcon}
          title="Total Distance"
          value={`${formatNumber(reportStats.totalDistance)} km`}
          color="green"
        />
        <MetricCard
          icon={UsersIcon}
          title="Passengers Onboard"
          value={formatNumber(reportStats.totalOnboard)}
          color="purple"
        />
        <MetricCard
          icon={ClockIcon}
          title="Total No-Shows"
          value={formatNumber(reportStats.totalNoShows)}
          color="red"
        />
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <Spinner />
          <Typography className="mt-2 text-gray-600">
            Fetching Driver Reports...
          </Typography>
        </div>
      ) : (
        <div>
          <Typography variant="h5" className="mb-4 font-bold text-gray-700">
            Dispatch Details
          </Typography>
          <Card className="w-full shadow-lg border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] table-auto text-left">
                <thead className="sticky top-0 bg-gray-100 z-10">
                  <tr className="border-b border-gray-200">
                    <th className="p-4">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Route
                      </Typography>
                    </th>
                    <th className="p-4">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Vehicle
                      </Typography>
                    </th>
                    <th className="p-4">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Driver
                      </Typography>
                    </th>
                    <th className="p-4">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Trip Start
                      </Typography>
                    </th>
                    <th className="p-4">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Trip End
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Distance
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Booked
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        Onboard
                      </Typography>
                    </th>
                    <th className="p-4 text-right">
                      <Typography
                        as="p"
                        className="font-semibold text-gray-600 text-sm"
                      >
                        No-Show
                      </Typography>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length > 0 ? (
                    tableRows
                  ) : (
                    <tr>
                      <td colSpan="9" className="p-8 text-center text-gray-500">
                        No report data found for the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

const MetricCard = ({ icon: Icon, title, value, color }) => (
  <Card
    className={`bg-gradient-to-br from-${color}-50 to-${color}-100 shadow-md`}
  >
    <CardBody className="flex items-center p-4">
      <Icon className={`w-10 h-10 text-${color}-600 mr-4`} />
      <div>
        <Typography
          as="p"
          className={`font-medium text-${color}-600 uppercase text-sm`}
        >
          {title}
        </Typography>
        <Typography variant="h4" className={`font-bold text-${color}-800`}>
          {value}
        </Typography>
      </div>
    </CardBody>
  </Card>
);

export default DriverReportComponent;

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { fetchRevenueByMonth } from "@/apis/capAdmin";

// Fallback SVG icon
const EllipsisVerticalIcon = ({ className }) => (
  <svg
    className={className}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle cx="12" cy="5" r="2" fill="currentColor" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <circle cx="12" cy="19" r="2" fill="currentColor" />
  </svg>
);

// Dynamic import of ApexCharts
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

const CompanyExpenditureGraph = () => {
  const now = new Date();
  const [viewMode, setViewMode] = useState("Monthly");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [years, setYears] = useState([now.getFullYear()]);
  const [expenditureData, setExpenditureData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const userDetails = JSON.parse(localStorage.getItem("userDetails"));
        const agencyId = userDetails?.agencyId;

        const response = await fetchRevenueByMonth(token, agencyId, year);
        if (!response || response === false) {
          throw new Error("Failed to fetch revenue data");
        }

        setExpenditureData(response);

        // Determine unique years from API response (e.g., ["2024", "2025"])
        const uniqueYears = [
          ...new Set(
            response.map((item) => parseInt(item.month.split(" ")[1]))
          ),
        ];
        setYears(
          uniqueYears.length ? uniqueYears.sort((a, b) => a - b) : [year]
        );
      } catch (err) {
        setAlert({
          status: true,
          message: "Error fetching expenditure data.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [year]);

  // Prepare chart data based on view mode
  const getChartData = () => {
    if (!expenditureData || expenditureData.length === 0) return [];

    if (viewMode === "Yearly") {
      // Aggregate revenue across all months per year
      const yearlyTotals = {};
      expenditureData.forEach((item) => {
        const itemYear = parseInt(item.month.split(" ")[1]);
        yearlyTotals[itemYear] =
          (yearlyTotals[itemYear] || 0) + (item.revenue || 0);
      });

      return Object.entries(yearlyTotals).map(([yr, total]) => ({
        label: yr,
        expenditure: total,
      }));
    }

    if (viewMode === "Monthly") {
      // Only show the selected year's months
      return expenditureData
        .filter((item) => item.month.endsWith(year.toString()))
        .map((item) => ({
          label: item.month.split(" ")[0],
          expenditure: item.revenue,
        }));
    }

    if (viewMode === "Weekly") {
      // Show weekly breakdown for selected month & year
      const shortMonth = months[month - 1].slice(0, 3);
      const selectedMonthData = expenditureData.find(
        (item) => item.month === `${shortMonth} ${year}`
      );

      if (!selectedMonthData || !selectedMonthData.weeks) return [];

      return Object.entries(selectedMonthData.weeks).map(([wk, value]) => ({
        label: wk.replace("week", "Week "),
        expenditure: value,
      }));
    }

    return [];
  };

  const chartData = getChartData();

  // Chart configuration
  const options = {
    colors: ["#465fff"],
    chart: {
      type: "bar",
      toolbar: { show: false },
      fontFamily: "Outfit, sans-serif",
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: viewMode === "Weekly" ? "20%" : "40%",
        borderRadius: 5,
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    xaxis: {
      categories: chartData.map((d) => d.label),
      labels: {
        rotate: viewMode === "Weekly" ? -45 : 0,
        style: { fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        formatter: (val) => `KSh ${Number(val).toLocaleString()}`,
      },
    },
    tooltip: {
      y: { formatter: (val) => `KSh ${Number(val).toLocaleString()}` },
    },
  };

  const series = [
    {
      name: "Expenditure",
      data: chartData.map((d) => d.expenditure || 0),
    },
  ];

  // Render
  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {alert.status && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-lg">
          {alert.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          {viewMode} Expenditure
        </h3>

        <div className="flex items-center space-x-4">
          {/* View mode selector */}
          <select
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600"
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>

          {/* Month selector (hidden for yearly) */}
          {viewMode === "Weekly" && (
            <select
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {months.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          )}

          {/* Year selector */}
          <select
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-600"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="More options"
          >
            <EllipsisVerticalIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="-ml-5 min-w-[650px] xl:min-w-full pl-2">
          {chartData.length > 0 ? (
            <ReactApexChart
              options={options}
              series={series}
              type="bar"
              height={viewMode === "Weekly" ? 250 : 200}
              width="100%"
            />
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No expenditure data available for{" "}
              {viewMode === "Yearly" ? year : `${months[month - 1]} ${year}`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyExpenditureGraph;

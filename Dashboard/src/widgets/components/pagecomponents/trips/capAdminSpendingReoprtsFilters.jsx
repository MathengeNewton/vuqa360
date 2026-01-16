import React, { useState, useEffect } from "react";
import { Select, Option, Input, Button } from "@material-tailwind/react";
import { fetchOrganisations } from "@/apis/clients";
import { fetchRoutesData } from "@/apis/maintenances";
import sendSentryAlert from "@/utils/sentryUtil";

export function CapAdminPassengerSpendingReportFilters({
  userData,
  onApplyFilters,
  agencies = [],
}) {
  const [clients, setClients] = useState([]);
  const [routes, setRoutes] = useState([]);

  const sessions = [
    { value: "MORNING", label: "Morning" },
    { value: "EVENING", label: "Evening" },
  ];

  const routeTypes = [
    { value: "REGULAR", label: "Regular" },
    { value: "SECURITY", label: "Security" },
  ];

  const status = [
    { value: "NEW", label: "New" },
    { value: "RESERVED", label: "Reserved" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "COMPLETED", label: "Completed" },
  ];

  const [filters, setFilters] = useState({
    clientId: userData?.agencyId || "",
    routeId: "",
    startDate: "",
    endDate: "",
    session: "",
    routeType: "",
    status: "",
    agency: "",
    searchQuery: "",
  });

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const token = localStorage.getItem("token");

        const organisations =
          userData.roles === "CAPADMIN"
            ? await fetchOrganisations(token)
            : await fetchOrganisations(token);

        if (organisations) {
          setClients(
            userData.roles === "CAPADMIN" ? organisations : organisations.data
          );
        }

        // Fetch routes
        const routesData = await fetchRoutesData(token);
        if (routesData && routesData.routes) {
          setRoutes(routesData.routes);
        }
      } catch (error) {
        console.error("Error loading filter data:", error);
        sendSentryAlert(error);
      }
    };

    fetchFilterData();
  }, [userData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      clientId: userData?.agencyId || "",
      routeId: "",
      startDate: "",
      endDate: "",
      session: "",
      routeType: "",
      status: "",
      agency: "",
      searchQuery: "",
    };
    setFilters(clearedFilters);
    onApplyFilters(clearedFilters);
  };

  return (
    <div className="bg-gray-900 rounded-lg p-4">
      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-4">
        {/* Start Date */}
        <div className="flex-1 flex items-center gap-1 bg-white/10 px-2 py-1 rounded">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-4 h-4 text-white flex-shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
            />
          </svg>
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            className="!border-none bg-transparent text-white w-full"
            labelProps={{ className: "hidden" }}
            containerProps={{ className: "w-full !min-w-0" }}
          />
        </div>

        {/* End Date */}
        <div className="flex-1 flex items-center gap-1 bg-white/10 px-2 py-1 rounded">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-4 h-4 text-white flex-shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
            />
          </svg>
          <Input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            className="!border-none bg-transparent text-white w-full"
            labelProps={{ className: "hidden" }}
            containerProps={{ className: "w-full !min-w-0" }}
          />
        </div>

        {/* Search Query */}
        <div className="flex-1 flex items-center gap-1 bg-white/10 px-2 py-1 rounded">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-4 h-4 text-white flex-shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
          <Input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => handleFilterChange("searchQuery", e.target.value)}
            className="!border-none bg-transparent text-white w-full"
            placeholder="Search name / index"
            labelProps={{ className: "hidden" }}
            containerProps={{ className: "w-full !min-w-0" }}
          />
        </div>

        {/* Agency Filter */}
        <div className="flex-1 bg-white/10 px-2 py-1 rounded">
          <Select
            value={filters.agency}
            onChange={(value) => handleFilterChange("agency", value)}
            className="!border-none bg-transparent text-white"
            containerProps={{ className: "w-full" }}
            label={filters.agency || "Client"}
            labelProps={{ className: "text-white" }}
          >
            <Option value="">All Clients</Option>
            {agencies.map((agency) => (
              <Option key={agency} value={agency} className="text-gray-900">
                {agency}
              </Option>
            ))}
          </Select>
        </div>

        {/* Route Filter */}
        <div className="flex-1 bg-white/10 px-2 py-1 rounded">
          <Select
            value={filters.routeId}
            onChange={(value) => handleFilterChange("routeId", value)}
            className="!border-none bg-transparent text-white"
            containerProps={{ className: "w-full" }}
            label={
              filters.routeId
                ? routes.find((r) => r.id === filters.routeId)?.route_code ||
                  "All Routes"
                : "All Routes"
            }
            labelProps={{ className: "text-white" }}
          >
            {routes.map((route) => (
              <Option key={route.id} value={route.id} className="text-gray-900">
                {route.route_code}
              </Option>
            ))}
          </Select>
        </div>

        {/* Session Filter */}
        <div className="flex-1 bg-white/10 px-2 py-1 rounded">
          <Select
            value={filters.session}
            onChange={(value) => handleFilterChange("session", value)}
            className="!border-none bg-transparent text-white"
            containerProps={{ className: "w-full" }}
            label={
              filters.session
                ? sessions.find((s) => s.value === filters.session)?.label ||
                  "All Sessions"
                : "All Sessions"
            }
            labelProps={{ className: "text-white" }}
          >
            {sessions.map((s) => (
              <Option key={s.value} value={s.value} className="text-gray-900">
                {s.label}
              </Option>
            ))}
          </Select>
        </div>

        {/* Route Type Filter */}
        <div className="flex-1 bg-white/10 px-2 py-1 rounded">
          <Select
            value={filters.routeType}
            onChange={(value) => handleFilterChange("routeType", value)}
            className="!border-none bg-transparent text-white"
            containerProps={{ className: "w-full" }}
            label={
              filters.routeType
                ? routeTypes.find((t) => t.value === filters.routeType)
                    ?.label || "Route Type"
                : "Route Type"
            }
            labelProps={{ className: "text-white" }}
          >
            {routeTypes.map((t) => (
              <Option key={t.value} value={t.value} className="text-gray-900">
                {t.label}
              </Option>
            ))}
          </Select>
        </div>

        {/* Status Filter */}
        <div className="flex-1 bg-white/10 px-2 py-1 rounded">
          <Select
            value={filters.status}
            onChange={(value) => handleFilterChange("status", value)}
            className="!border-none bg-transparent text-white"
            containerProps={{ className: "w-full" }}
            label={
              filters.status
                ? status.find((s) => s.value === filters.status)?.label ||
                  "Status"
                : "Status"
            }
            labelProps={{ className: "text-white" }}
          >
            {status.map((s) => (
              <Option key={s.value} value={s.value} className="text-gray-900">
                {s.label}
              </Option>
            ))}
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-start gap-2">
          <Button
            size="sm"
            variant="outlined"
            className="border-white/30 text-white hover:bg-white/10"
            onClick={handleClearFilters}
          >
            Clear
          </Button>
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleApplyFilters}
          >
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CapAdminPassengerSpendingReportFilters;

import React, { useState, useEffect } from "react";
import { Select, Option, Input, Button } from "@material-tailwind/react";
import { fetchOrganisations, fetchDepartments } from "@/apis/clients";
import { fetchRoutesData } from "@/apis/maintenances";
import sendSentryAlert from "@/utils/sentryUtil";

export function CapAdminBookingFilters({ userData, onApplyFilters }) {
  const [clients, setClients] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [agencies, setAgencies] = useState([]);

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
    clientId: userData.agencyId,
    routeId: "",
    startDate: "",
    endDate: "",
    session: "",
    routeType: "",
    status: "",
    agency_id: "",
    searchQuery: "",
  });

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const token = localStorage.getItem("token");

        const organisations =
          userData.roles === "CAPADMIN"
            ? await fetchDepartments(token, userData.agencyId)
            : await fetchOrganisations(token);

        if (organisations) {
          setClients(
            userData.roles === "CAPADMIN" ? organisations : organisations.data
          );
        }

        const fetchedAgencies = await fetchDepartments(
          token,
          userData.agencyId
        );
        if (fetchedAgencies) {
          setAgencies(fetchedAgencies.result);
        }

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
  }, []);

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
    setFilters({
      clientId: userData.agencyId,
      routeId: "",
      startDate: "",
      endDate: "",
      session: "",
      routeType: "",
      status: "",
      agency_id: "",
      searchQuery: "",
    });
    onApplyFilters({});
  };

  const DateInput = ({ value, onChange, label }) => (
    <div className="w-full">
      <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-lg w-full">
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
          value={value}
          onChange={onChange}
          className="!border-none !border-transparent bg-gray-100 text-white w-full focus:ring-0 focus:border-transparent"
          labelProps={{ className: "hidden" }}
          containerProps={{
            className: "w-full p-0 m-0 min-w-0",
          }}
        />
      </div>
    </div>
  );

  const FilterSelect = ({ value, onChange, label, children }) => (
    <Select
      value={value}
      onChange={onChange}
      className="!border-none bg-white/10 text-white focus:ring-0 focus:border-transparent"
      containerProps={{ className: "w-full min-w-[120px]" }}
      label={label}
      labelProps={{ className: "text-white/80" }}
    >
      {children}
    </Select>
  );

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        {/* Start Date - Own grid cell */}
        <DateInput
          value={filters.startDate}
          onChange={(e) => handleFilterChange("startDate", e.target.value)}
          label="Start Date"
        />

        {/* End Date - Own separate grid cell */}
        <DateInput
          value={filters.endDate}
          onChange={(e) => handleFilterChange("endDate", e.target.value)}
          label="End Date"
        />

        {/* Agency Filter */}
        <FilterSelect
          value={filters.agency_id}
          onChange={(value) => handleFilterChange("agency_id", value)}
          label={
            filters.agency_id
              ? agencies.find((a) => a.id === filters.agency_id)?.name ||
                "Agency"
              : "Agency"
          }
        >
          {agencies?.map((agency) => (
            <Option key={agency.id} value={agency.id} className="text-gray-900">
              {agency.name}
            </Option>
          ))}
        </FilterSelect>

        {/* Route Filter */}
        <FilterSelect
          value={filters.routeId}
          onChange={(value) => handleFilterChange("routeId", value)}
          label={
            filters.routeId
              ? routes.find((r) => r.id === filters.routeId)?.route_code ||
                "All Routes"
              : "All Routes"
          }
        >
          {routes.map((route) => (
            <Option key={route.id} value={route.id} className="text-gray-900">
              {route.route_code}
            </Option>
          ))}
        </FilterSelect>

        {/* Session Filter */}
        <FilterSelect
          value={filters.session}
          onChange={(value) => handleFilterChange("session", value)}
          label={
            filters.session
              ? sessions.find((s) => s.value === filters.session)?.label ||
                "All Sessions"
              : "All Sessions"
          }
        >
          {sessions.map((session) => (
            <Option
              key={session.value}
              value={session.value}
              className="text-gray-900"
            >
              {session.label}
            </Option>
          ))}
        </FilterSelect>

        {/* Route Type Filter */}
        <FilterSelect
          value={filters.routeType}
          onChange={(value) => handleFilterChange("routeType", value)}
          label={
            filters.routeType
              ? routeTypes.find((t) => t.value === filters.routeType)?.label ||
                "Route Type"
              : "Route Type"
          }
        >
          {routeTypes.map((type) => (
            <Option
              key={type.value}
              value={type.value}
              className="text-gray-900"
            >
              {type.label}
            </Option>
          ))}
        </FilterSelect>

        {/* Status Filter */}
        <FilterSelect
          value={filters.status}
          onChange={(value) => handleFilterChange("status", value)}
          label={
            filters.status
              ? status.find((s) => s.value === filters.status)?.label ||
                "Status"
              : "Status"
          }
        >
          {status.map((stat) => (
            <Option
              key={stat.value}
              value={stat.value}
              className="text-gray-900"
            >
              {stat.label}
            </Option>
          ))}
        </FilterSelect>

        {/* Buttons - Spans remaining space */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2 2xl:col-span-2 flex flex-col sm:flex-row gap-2 sm:items-end">
          <Button
            size="sm"
            variant="text"
            className="text-white hover:bg-white/20 w-full sm:w-auto"
            onClick={handleClearFilters}
          >
            Clear
          </Button>
          <Button
            size="sm"
            className="bg-white text-gray-900 hover:shadow-lg w-full sm:w-auto"
            onClick={handleApplyFilters}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CapAdminBookingFilters;

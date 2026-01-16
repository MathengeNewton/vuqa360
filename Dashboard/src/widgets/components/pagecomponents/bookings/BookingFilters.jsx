import React, { useState, useEffect } from "react";
import { Select, Option, Input, Button } from "@material-tailwind/react";
import { fetchOrganisations, fetchDepartments } from "@/apis/clients";
import { fetchRoutesData } from "@/apis/maintenances";
import sendSentryAlert from "@/utils/sentryUtil";

export function BookingFilters({ onApplyFilters }) {
  const [clients, setClients] = useState([]);
  const [routes, setRoutes] = useState([]);

  const sessions = [
    { value: "INBOUND", label: "Morning" },
    { value: "OUTBOUND", label: "Evening" },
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
    { value: "NO_SHOW", label: "No Show" },
    { value: "NO_BOOKING", label: "No Bookings" },
    { value: "CANCELLED", label: "Cancelled" },
  ];

  const [filters, setFilters] = useState({
    clientId: "",
    routeId: "",
    startDate: "",
    endDate: "",
    session: "",
    routeType: "",
    status: "",
    searchQuery: "",
  });

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userDetails"));

        const organisations =
          userData.roles === "CAPADMIN"
            ? await fetchDepartments(token, userData.agencyId)
            : await fetchOrganisations(token);

        if (organisations) {
          setClients(
            userData.roles === "CAPADMIN" ? organisations : organisations.data
          );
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
      clientId: "",
      routeId: "",
      startDate: "",
      endDate: "",
      session: "",
      routeType: "",
      status: "",
      searchQuery: "",
    });
    onApplyFilters({});
  };

  return (
    <div className="p-4 bg-gray-900/60 rounded-lg w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Date Range */}

        <Input
          type="date"
          value={filters.startDate}
          onChange={(e) => handleFilterChange("startDate", e.target.value)}
          label="Start Date"
          className="bg-white/10 text-white focus:ring-0"
          containerProps={{ className: "w-full" }}
        />
        <Input
          type="date"
          value={filters.endDate}
          onChange={(e) => handleFilterChange("endDate", e.target.value)}
          label="End Date"
          className="bg-white/10 text-white focus:ring-0"
          containerProps={{ className: "w-full" }}
        />

        {/* Route */}
        <div className="relative z-40">
          <Select
            value={filters.routeId}
            onChange={(value) => handleFilterChange("routeId", value)}
            label="Route"
            className="bg-white/10 text-white focus:ring-0"
          >
            {routes.map((route) => (
              <Option key={route.id} value={route.id} className="text-gray-900">
                {route.route_code}
              </Option>
            ))}
          </Select>
        </div>

        {/* Session */}
        <div className="relative z-30">
          <Select
            value={filters.session}
            onChange={(value) => handleFilterChange("session", value)}
            label="Session"
            className="bg-white/10 text-white focus:ring-0"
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
          </Select>
        </div>

        {/* Client */}
        <div className="relative z-20">
          <Select
            value={filters.clientId}
            onChange={(value) => handleFilterChange("clientId", value)}
            label="Client"
            className="bg-white/10 text-white focus:ring-0"
          >
            {clients?.map((client) => (
              <Option
                key={client.id}
                value={client.id}
                className="text-gray-900"
              >
                {client.name}
              </Option>
            ))}
          </Select>
        </div>

        {/* Route Type */}
        <div className="relative z-10">
          <Select
            value={filters.routeType}
            onChange={(value) => handleFilterChange("routeType", value)}
            label="Route Type"
            className="bg-white/10 text-white focus:ring-0"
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
          </Select>
        </div>

        {/* Status */}
        <div className="relative z-0">
          <Select
            value={filters.status}
            onChange={(value) => handleFilterChange("status", value)}
            label="Status"
            className="bg-white/10 text-white focus:ring-0"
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
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-end gap-2 mt-2 sm:mt-0">
          <Button
            size="sm"
            variant="outlined"
            className="text-white border-white hover:bg-white/10 w-full sm:w-auto"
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

export default BookingFilters;

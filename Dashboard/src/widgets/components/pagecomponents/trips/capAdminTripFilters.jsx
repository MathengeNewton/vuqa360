import React, { useState, useEffect } from "react";
import {
  Select,
  Option,
  Input,
  Button,
  Popover,
  PopoverHandler,
  PopoverContent,
  Typography,
} from "@material-tailwind/react";
import { fetchRoutesData } from "@/apis/maintenances";
import { fetchOrganisations } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";

export function CapAdminTripFilters({ userData, onApplyFilters, trips }) {
  const [routes, setRoutes] = useState([]);
  const [clients, setClients] = useState([]);

  const routeTypes = [
    { value: "REGULAR", label: "Regular" },
    { value: "SECURITY", label: "Security" },
  ];

  const sessions = [
    { value: "INBOUND", label: "Inbound" },
    { value: "OUTBOUND", label: "Outbound" },
  ];

  const [filters, setFilters] = useState({
    clientId: "",
    routeId: "",
    startDate: "",
    endDate: "",
    session: "",
    routeType: "",
    searchQuery: "",
  });
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const token = localStorage.getItem("token");

        // Fetch routes
        const routesData = await fetchRoutesData(token);
        if (routesData?.routes) {
          setRoutes(routesData.routes);
        }

        // Fetch organisations (clients)
        const organisationsRes = await fetchOrganisations(token);
        const organisations = organisationsRes?.data || organisationsRes || [];

        if (userData.roles === "CAPADMIN") {
          // CAPADMIN only sees their agency
          const userAgency = organisations.find(
            (agency) => agency.id === userData.agencyId
          );
          setClients(userAgency ? [userAgency] : []);
        } else if (userData.roles === "SUPERADMIN") {
          // SUPERADMIN sees all
          setClients(organisations);
        } else {
          setClients([]);
        }
      } catch (error) {
        console.error("Error loading filter data:", error);
        sendSentryAlert(error);
        setClients([]);
      }
    };

    if (userData) fetchFilterData();
  }, [userData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApplyFilters = () => {
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== "")
    );
    onApplyFilters(activeFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      clientId: "",
      routeId: "",
      startDate: "",
      endDate: "",
      session: "",
      routeType: "",
      searchQuery: "",
    });
    onApplyFilters({});
  };

  return (
    <div className="p-4 sm:p-6 bg-[#1C1C1C] rounded-lg w-full mb-3">
      <div className="grid grid-cols-1 xs:grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-center">
        <Popover placement="bottom-start">
          <PopoverHandler>
            <Button
              variant="text"
              className="flex items-center gap-2 bg-[#2C2C2C] text-white normal-case px-4 py-2 shadow-none hover:shadow-none w-full text-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                />
              </svg>
              <span className="flex-1 text-left truncate text-sm">
                {filters.startDate || filters.endDate
                  ? `${filters.startDate || "Start"} - ${
                      filters.endDate || "End"
                    }`
                  : "Select Date Range"}
              </span>
            </Button>
          </PopoverHandler>
          <PopoverContent className="z-[9999] p-0 w-full max-w-[20rem]">
            <div className="p-4">
              <div className="flex flex-col gap-4">
                <div>
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-medium"
                  >
                    Start Date
                  </Typography>
                  <Input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) =>
                      handleFilterChange("startDate", e.target.value)
                    }
                    className="!border-blue-gray-200 focus:!border-blue-500 text-sm"
                    labelProps={{ className: "hidden" }}
                  />
                </div>
                <div>
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-medium"
                  >
                    End Date
                  </Typography>
                  <Input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) =>
                      handleFilterChange("endDate", e.target.value)
                    }
                    className="!border-blue-gray-200 focus:!border-blue-500 text-sm"
                    labelProps={{ className: "hidden" }}
                  />
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <Select
          value={filters.clientId}
          onChange={(value) => handleFilterChange("clientId", value)}
          className="!border-none bg-[#2C2C2C] text-white focus:ring-0 focus:border-transparent text-sm"
          menuProps={{ className: "max-h-60 overflow-y-auto" }}
          containerProps={{ className: "w-full min-w-[8rem]" }}
          label={
            filters.clientId
              ? clients.find((c) => c.id === filters.clientId)?.name
              : "Clients"
          }
          labelProps={{ className: "text-white text-sm" }}
        >
          <Option value="" className="text-gray-900 text-sm">
            All Clients
          </Option>
          {clients.map((client) => (
            <Option
              key={`client-${client.id}`}
              value={client.id}
              className="text-gray-900 text-sm"
            >
              {client.name}
            </Option>
          ))}
        </Select>

        <Select
          value={filters.routeId}
          onChange={(value) => handleFilterChange("routeId", value)}
          className="!border-none bg-[#2C2C2C] text-white focus:ring-0 focus:border-transparent text-sm"
          menuProps={{ className: "max-h-60 overflow-y-auto" }}
          containerProps={{ className: "w-full min-w-[8rem]" }}
          label={
            filters.routeId
              ? routes.find((r) => r.id === filters.routeId)?.route_code ||
                "All Routes"
              : "All Routes"
          }
          labelProps={{ className: "text-white text-sm" }}
        >
          <Option value="" className="text-gray-900 text-sm">
            All Routes
          </Option>
          {routes.map((route) => (
            <Option
              key={route.id}
              value={route.id}
              className="text-gray-900 text-sm"
            >
              {route.route_code}
            </Option>
          ))}
        </Select>

        <Select
          value={filters.routeType}
          onChange={(value) => handleFilterChange("routeType", value)}
          className="!border-none bg-[#2C2C2C] text-white focus:ring-0 focus:border-transparent text-sm"
          menuProps={{ className: "max-h-60 overflow-y-auto" }}
          containerProps={{ className: "w-full min-w-[8rem]" }}
          label={
            filters.routeType
              ? routeTypes.find((t) => t.value === filters.routeType)?.label ||
                "Route Type"
              : "Route Type"
          }
          labelProps={{ className: "text-white text-sm" }}
        >
          <Option value="" className="text-gray-900 text-sm">
            All Types
          </Option>
          {routeTypes.map((type) => (
            <Option
              key={type.value}
              value={type.value}
              className="text-gray-900 text-sm"
            >
              {type.label}
            </Option>
          ))}
        </Select>

        <Select
          value={filters.session}
          onChange={(value) => handleFilterChange("session", value)}
          className="!border-none bg-[#2C2C2C] text-white focus:ring-0 focus:border-transparent text-sm"
          menuProps={{ className: "max-h-60 overflow-y-auto" }}
          containerProps={{ className: "w-full min-w-[8rem]" }}
          label={
            filters.session
              ? sessions.find((s) => s.value === filters.session)?.label ||
                "Session"
              : "Session"
          }
          labelProps={{ className: "text-white text-sm" }}
        >
          <Option value="" className="text-gray-900 text-sm">
            All Sessions
          </Option>
          {sessions.map((session) => (
            <Option
              key={session.value}
              value={session.value}
              className="text-gray-900 text-sm"
            >
              {session.label}
            </Option>
          ))}
        </Select>

        <div className="flex flex-nowrap space-x-3">
          <Button
            size="sm"
            variant="text"
            className="text-white bg-[#2C2C2C] hover:bg-[#2C2C2C]/90 w-full xs:w-auto transition-colors text-sm py-2 min-w-[4rem]"
            onClick={handleClearFilters}
          >
            Clear
          </Button>
          <Button
            size="sm"
            className="bg-white text-gray-900 hover:opacity-90 w-full xs:w-auto transition-colors text-sm py-2 min-w-[4rem]"
            onClick={handleApplyFilters}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CapAdminTripFilters;

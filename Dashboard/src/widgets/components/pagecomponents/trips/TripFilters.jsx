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
import { fetchOrganisations, fetchDepartments } from "@/apis/clients";
import { fetchRoutesData } from "@/apis/maintenances";
import sendSentryAlert from "@/utils/sentryUtil";

export function TripFilters({ onApplyFilters }) {
  const [clients, setClients] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [filters, setFilters] = useState({
    clientId: "",
    routeId: "",
    startDate: "",
    endDate: "",
    session: "",
    routeType: "",
    searchQuery: "",
    status: "",
  });

  const routeTypes = [
    { value: "REGULAR", label: "Regular" },
    { value: "SECURITY", label: "Security" },
  ];

  const sessions = [
    { value: "inbound", label: "Inbound" },
    { value: "outbound", label: "Outbound" },
  ];

  const statuses = [
    { value: "NEW", label: "New" },
    { value: "PENDING_DISPATCH", label: "Pending Dispatch" },
    { value: "DISPATCHED", label: "Dispatched" },
    { value: "ACTIVE", label: "Active" },
    { value: "ACCEPTED", label: "Accepted" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "COMPLETED", label: "Completed" },
  ];

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const token = localStorage.getItem("token");
        const userData = JSON.parse(localStorage.getItem("userDetails"));

        // Fetch clients based on user role
        const organisations =
          userData.roles === "CAPADMIN"
            ? await fetchDepartments(token, userData.agencyId)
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
      routeType: "",
      session: "",
      searchQuery: "",
      status: "",
    });
    onApplyFilters({});
  };

  return (
    <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 p-2 mb-2 bg-[#1C1C1C] rounded">
      <Popover placement="bottom-start">
        <PopoverHandler>
          <Button
            variant="text"
            className="flex items-center gap-2 bg-[#2C2C2C] text-white normal-case px-4 py-2 shadow-none hover:shadow-none w-full"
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
            <span className="flex-1 text-left">
              {filters.startDate || filters.endDate
                ? `${filters.startDate || "Start"} - ${
                    filters.endDate || "End"
                  }`
                : "Select Date Range"}
            </span>
          </Button>
        </PopoverHandler>
        <PopoverContent className="z-[9999] p-0">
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
                  className="!border-blue-gray-200 focus:!border-blue-500"
                  labelProps={{
                    className: "hidden",
                  }}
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
                  className="!border-blue-gray-200 focus:!border-blue-500"
                  labelProps={{
                    className: "hidden",
                  }}
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Select
        value={filters.routeId}
        onChange={(value) => handleFilterChange("routeId", value)}
        className="!border-none bg-[#2C2C2C] text-white w-full"
        containerProps={{
          className: "w-full ",
        }}
        label={
          filters.routeId
            ? routes.find((r) => r.id === filters.routeId)?.route_code
            : "All Routes"
        }
        labelProps={{
          className: "text-white",
        }}
      >
        {routes.map((route) => (
          <Option key={route.id} value={route.id} className="text-gray-900">
            {route.route_code}
          </Option>
        ))}
      </Select>

      <Select
        value={filters.clientId}
        onChange={(value) => handleFilterChange("clientId", value)}
        className="!border-none bg-[#2C2C2C] text-white w-full"
        containerProps={{
          className: "w-full ",
        }}
        label={
          filters.clientId
            ? clients.find((c) => c.id === filters.clientId)?.name
            : "All Clients"
        }
        labelProps={{
          className: "text-white",
        }}
      >
        {clients.map((client) => (
          <Option key={client.id} value={client.id} className="text-gray-900">
            {client.name}
          </Option>
        ))}
      </Select>

      <Select
        value={filters.routeType}
        onChange={(value) => handleFilterChange("routeType", value)}
        className="!border-none bg-[#2C2C2C] text-white w-full"
        containerProps={{
          className: "w-full ",
        }}
        label={
          filters.routeType
            ? routeTypes.find((t) => t.value === filters.routeType)?.label
            : "Route Type"
        }
        labelProps={{
          className: "text-white",
        }}
      >
        <Option value="REGULAR" className="text-gray-900">
          Regular
        </Option>
        <Option value="SECURITY" className="text-gray-900">
          Security
        </Option>
      </Select>

      <Select
        value={filters.session}
        onChange={(value) => handleFilterChange("session", value)}
        className="!border-none bg-[#2C2C2C] text-white w-full"
        containerProps={{
          className: "w-full ",
        }}
        label={
          filters.session
            ? sessions.find((s) => s.value === filters.session)?.label
            : "Session"
        }
        labelProps={{
          className: "text-white",
        }}
      >
        <Option value="inbound" className="text-gray-900">
          Inbound
        </Option>
        <Option value="outbound" className="text-gray-900">
          Outbound
        </Option>
      </Select>

      <Select
        value={filters.status}
        onChange={(value) => handleFilterChange("status", value)}
        className="!border-none bg-[#2C2C2C] text-white w-full"
        containerProps={{
          className: "w-full ",
        }}
        label={
          filters.status
            ? statuses.find((s) => s.value === filters.status)?.label
            : "Status"
        }
        labelProps={{
          className: "text-white",
        }}
      >
        {statuses.map((status) => (
          <Option
            key={status.value}
            value={status.value}
            className="text-gray-900"
          >
            {status.label}
          </Option>
        ))}
      </Select>

      <div className="flex items-center gap-2">
        <Button
          variant="text"
          className="text-white bg-gray-800 hover:bg-gray-900 flex-1"
          onClick={handleClearFilters}
        >
          Clear
        </Button>
        <Button
          className="bg-white text-gray-900 hover:opacity-90 flex-1"
          onClick={handleApplyFilters}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

export default TripFilters;

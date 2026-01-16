import React, { useState } from "react";
import { Input, Select, Option, Button } from "@material-tailwind/react";

const statusOptions = [
  { label: "All", value: "" },
  { label: "New", value: "New" },
  { label: "Dispatched", value: "Dispatched" },
  { label: "Active", value: "Active" },
  { label: "Completed", value: "Completed" },
  { label: "Cancelled", value: "Cancelled" },
];

const sessionOptions = [
  { label: "All", value: "" },
  { label: "INBOUND", value: "INBOUND" },
  { label: "OUTBOUND", value: "OUTBOUND" },
];

const routeTypeOptions = [
  { label: "All", value: "" },
  { label: "REGULAR", value: "REGULAR" },
  { label: "SECURITY", value: "SECURITY" },
];

const DispatchFilters = ({ onApplyFilters }) => {
  const [filters, setFilters] = useState({
    trip_status: "",
    trip_date_from: "",
    trip_date_to: "",
    route_type: "",
    session: "",
  });

  const handleChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleClear = () => {
    const cleared = {
      trip_status: "",
      trip_date_from: "",
      trip_date_to: "",
      route_type: "",
      session: "",
    };
    setFilters(cleared);
    onApplyFilters({});
  };

  const handleApply = () => {
    onApplyFilters(filters);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4  gap-3 items-end mb-4 p-2">
      <Select
        label="Status"
        value={filters.trip_status}
        onChange={(value) => handleChange("trip_status", value)}
        className="bg-white/10"
        containerProps={{ className: "w-full" }}
      >
        {statusOptions.map((opt) => (
          <Option key={opt.value} value={opt.value}>
            {opt.label}
          </Option>
        ))}
      </Select>
      <Input
        label="From Date"
        type="date"
        value={filters.trip_date_from}
        onChange={(e) => handleChange("trip_date_from", e.target.value)}
        className="bg-white/10"
        containerProps={{ className: "w-full" }}
      />
      <Input
        label="To Date"
        type="date"
        value={filters.trip_date_to}
        onChange={(e) => handleChange("trip_date_to", e.target.value)}
        className="bg-white/10"
        containerProps={{ className: "w-full" }}
      />
      <Select
        label="Route Type"
        value={filters.route_type}
        onChange={(value) => handleChange("route_type", value)}
        className="bg-white/10"
        containerProps={{ className: "w-full" }}
      >
        {routeTypeOptions.map((opt) => (
          <Option key={opt.value} value={opt.value}>
            {opt.label}
          </Option>
        ))}
      </Select>
      <Select
        label="Session"
        value={filters.session}
        onChange={(value) => handleChange("session", value)}
        className="bg-white/10"
        containerProps={{ className: "w-full" }}
      >
        {sessionOptions.map((opt) => (
          <Option key={opt.value} value={opt.value}>
            {opt.label}
          </Option>
        ))}
      </Select>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          className="bg-gray-900 text-gray-100 hover:shadow-lg flex-1"
          onClick={handleApply}
        >
          Apply
        </Button>
        <Button
          size="sm"
          variant="text"
          className="bg-red-900 text-white hover:bg-white/10 flex-1"
          onClick={handleClear}
        >
          Clear
        </Button>
      </div>
    </div>
  );
};

export default DispatchFilters;

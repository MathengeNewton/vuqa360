import React, { useState, useEffect, useMemo } from 'react';
import { DispatchTableComponent } from "@/widgets/components/reusableComponents/tables/dispatchTableComponent";
import GeneralAlert from '@/widgets/alerts/general';
import { fetchActiveDispatch } from "@/apis/trips";
import { Spinner, Input, Select, Option, Button } from "@material-tailwind/react";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";

const DipspatchedDispatchComponent = () => {
  const headers = [
    "Dispatch Code", "Vehicle", "Vehicle Capacity", "Route",
    "Status", "Trip date", "Session",  "Cost/KM", "Trip Cost"
  ];

  const columns = [
    "dispatchCode", "AssignedVehicleRegistration", "assignedVehicleCapacity", "routeCode",
    "trip_status", "trip_date", "leg", "cost_per_km", "total_cost"
  ];

  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dispatch, setDispatch] = useState([]);
  const [tripStatistics, setTripStatistics] = useState([]);

  // Filter state
  const [filters, setFilters] = useState({
    AssignedVehicleRegistration: "",
    routeCode: "",
    trip_status: "",
    trip_date: "",
    leg: "",
  });

  // Get unique statuses from the data
  const statusOptions = useMemo(() => {
    const set = new Set(dispatch.map(item => item.trip_status).filter(Boolean));
    return Array.from(set);
  }, [dispatch]);

  const fetchData = async () => {
    try {
      if (!loading) setIsRefreshing(true);
      const token = localStorage.getItem('token');
      const dispatchRecords = await fetchActiveDispatch(token, 1, 'dispatched');

      if (dispatchRecords) {
        setDispatch(dispatchRecords.data);
        setTripStatistics(dispatchRecords.stats);
      } else {
        setAlert({
          status: true,
          message: "Unable to fetch Dispatch records at this time.",
          type: 'error',
        });
      }
    } catch (error) {
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: 'We are having trouble fetching Dispatch data. Try again.',
        type: 'error',
      });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
    fetchData();
  }, []);

  // Filtering logic
  const filteredDispatch = dispatch.filter(item => {
    return (
      (filters.AssignedVehicleRegistration === "" || (item.AssignedVehicleRegistration || "").toLowerCase().includes(filters.AssignedVehicleRegistration.toLowerCase())) &&
      (filters.routeCode === "" || (item.routeCode || "").toLowerCase().includes(filters.routeCode.toLowerCase())) &&
      (filters.trip_status === "" || (item.trip_status || "").toLowerCase().includes(filters.trip_status.toLowerCase())) &&
      (filters.trip_date === "" || (item.trip_date || "").startsWith(filters.trip_date)) &&
      (filters.leg === "" || (item.leg || "").toLowerCase().includes(filters.leg.toLowerCase()))
    );
  });

  if (loading) {
    return <Spinner className="mx-auto mt-8" />;
  }

  return (
    <>
      {/* Top-right cog spinner when refreshing */}
      {isRefreshing && (
        <div className="fixed top-4 right-4 z-50 animate-spin">
          <Cog6ToothIcon className="w-6 h-6 text-gray-600" />
        </div>
      )}

      {alert.status && (
        <div className="w-[70%] mx-auto">
          <GeneralAlert props={{ ...alert, setAlert }} />
        </div>
      )}

      {/* Filters */}
      <div className="w-full mb-4 px-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
          <Input
            label="Vehicle"
            value={filters.AssignedVehicleRegistration}
            onChange={e => setFilters(f => ({ ...f, AssignedVehicleRegistration: e.target.value }))}
            className="bg-white/10"
            containerProps={{ className: "w-full" }}
          />
          <Input
            label="Route"
            value={filters.routeCode}
            onChange={e => setFilters(f => ({ ...f, routeCode: e.target.value }))}
            className="bg-white/10"
            containerProps={{ className: "w-full" }}
          />
          <Select
            label="Status"
            value={filters.trip_status}
            onChange={value => setFilters(f => ({ ...f, trip_status: value }))}
            className="bg-white/10"
            containerProps={{ className: "w-full" }}
          >
            <Option value="">All</Option>
            {statusOptions.map(status => (
              <Option key={status} value={status}>
                {status}
              </Option>
            ))}
          </Select>
          <Input
            label="Trip Date"
            type="date"
            value={filters.trip_date}
            onChange={e => setFilters(f => ({ ...f, trip_date: e.target.value }))}
            className="bg-white/10"
            containerProps={{ className: "w-full" }}
            labelProps={{ className: "md:!block" }}
          />
          <Input
            label="Session"
            value={filters.leg}
            onChange={e => setFilters(f => ({ ...f, leg: e.target.value }))}
            className="bg-white/10"
            containerProps={{ className: "w-full" }}
          />
          <div className="flex">
            <Button
              size="sm"
              variant="primary"
              className="text-gray-200"
              onClick={() => setFilters({ AssignedVehicleRegistration: "", routeCode: "", trip_status: "", trip_date: "", leg: "" })}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>

      <DispatchTableComponent
        headers={headers}
        columns={columns}
        data={filteredDispatch}
        sortableColumns={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={false}
        settingsColumn={true}
        hideCreateButton={true}
        fetchData={fetchData}
      />
    </>
  );
};

export default DipspatchedDispatchComponent;
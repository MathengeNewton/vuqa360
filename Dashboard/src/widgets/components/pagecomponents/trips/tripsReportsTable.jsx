import React, { useState, useEffect } from "react";
import { Spinner, Typography } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const TripsReportsTable = ({ trips, statistics }) => {
  const [filterTerms, setFilterTerms] = useState([]);
  const [secondFilterTerms, setSecondFilterTerms] = useState([]);
  const [thirdFilterTerms, setThirdFilterTerms] = useState([]);
  const [fourthFilterTerms, setFourthFilterTerms] = useState([]);

  const filterStatus = () => {
    const statuses = [...new Set(trips.map((b) => b.trip_status))].filter(
      Boolean
    );

    console.log("statusesstatuses:", statuses);
    setFilterTerms(statuses);
  };
  const routeFilter = () => {
    const routes = [...new Set(trips.map((b) => b.route_code))].filter(Boolean);
    setSecondFilterTerms(routes);
  };
  const sessionFilter = () => {
    const sessions = [...new Set(trips.map((b) => b.session))].filter(Boolean);
    setThirdFilterTerms(sessions);
  };
  const clientFilter = () => {
    const clients = [...new Set(trips.map((b) => b.client))].filter(Boolean);
    setFourthFilterTerms(clients);
  };
  useEffect(() => {
    filterStatus();
    routeFilter();
    sessionFilter();
    clientFilter();
  }, [trips]);

  const headers = [
    "Trip Code",
    "Clients",
    "Trip Date",
    "Start Time",
    "End Time",
    "Session",
    "Route",
    "Vehicle",
    "Vehicle Capacity",
    "Driver",
    "Reservations",
    "No Shows",
    "On Board",
    "No Code Bookings",
    "Distance",
    "Cost/KM",
    "Trip Cost",
  ];
  const columns = [
    "trip_code",
    "agency",
    "date",
    "pickup_time",
    "dropoff_time",
    "session",
    "route",
    "vehicle",
    "vehicle_capacity",
    "driver",
    "reservations",
    "noShows",
    "onBoard",
    "noCodeBookings",
    "distance",
    "cost/km",
    "trip_cost",
  ];

  // Export-only columns and headers
  const exportHeaders = ["Dispatch ID", ...headers];

  const exportColumns = ["dispatch_id", ...columns];

  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={trips}
      statistics={statistics}
      sortableColumns={[0, 1, 2, 3, 4, 5]}
      titleColumnIndex={0}
      searchEnabled={true}
      titleClickable={false}
      settingsColumn={false}
      hideCreateButton={true}
      filterEnabled={true}
      filterLabel={"Status"}
      filterOptions={filterTerms}
      secondFilterEnabled={true}
      secondFilterLabel={"Routes"}
      secondFilterOptions={secondFilterTerms}
      thirdFilterEnabled={true}
      thirdFilterLabel={"Sessions"}
      thirdFilterOptions={thirdFilterTerms}
      fourthFilterEnabled={true}
      fourthFilterLabel={"Clients"}
      fourthFilterOptions={fourthFilterTerms}
      exportHeaders={exportHeaders}
      exportColumns={exportColumns}
    />
  );
};

export default TripsReportsTable;

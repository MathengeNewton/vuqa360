import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button,
  Input,
  Select,
  Option,
} from "@material-tailwind/react";
import TripsTable from "@/widgets/components/pagecomponents/trips/tripsTable";
import TripStats from "@/widgets/components/pagecomponents/trips/TripStats";
import TripFilters from "@/widgets/components/pagecomponents/trips/TripFilters";
import { fetchTrips } from "@/apis/trips";
import { fetchOrganisations, fetchDepartments } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import { triggerTripCreation } from "@/apis/trips";

const token = localStorage.getItem("token");

export function Trips() {
  const [trips, setTrips] = useState([]);
  const [tripStats, setTripStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filteredTrips, setFilteredTrips] = useState([]);

  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogLoading, setDialogLoading] = useState(false);
  const [dialogSuccess, setDialogSuccess] = useState(false);
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  // Dialog form states
  const [runTripsDate, setRunTripsDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });

  const [runTripsStartDate, setRunTripsStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });
  const [runTripsEndDate, setRunTripsEndDate] = useState(() => {
    const today = new Date();
    return today.toISOString().slice(0, 10);
  });

  const [runTripsRouteType, setRunTripsRouteType] = useState("REGULAR");
  const [runTripsClient, setRunTripsClient] = useState("");
  const [clients, setClients] = useState([]);
  const [clientSearch, setClientSearch] = useState("");
  const [dialogApiResult, setDialogApiResult] = useState(null);

  // Fetch clients for dialog dropdown
  useEffect(() => {
    const fetchClients = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem("userDetails"));
        let organisations = [];
        if (userData?.roles === "CAPADMIN") {
          organisations = await fetchDepartments(token, userData.agencyId);
        } else {
          const orgRes = await fetchOrganisations(token);
          organisations = orgRes?.data || [];
        }
        setClients(organisations);
      } catch (error) {
        sendSentryAlert(error);
      }
    };
    if (dialogOpen) fetchClients();
  }, [dialogOpen]);

  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: "", type: "" });
      setLoading(true);
      const token = localStorage.getItem("token");
      const data = await fetchTrips(token, filters);
      if (data) {
        const tripsData = data.data || [];
        setTrips(tripsData);
        setFilteredTrips(tripsData);
        updateStats(data.statistics);
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message: "We are having trouble fetching trips data. Try again.",
          type: "error",
        });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching trips data. Try again.",
        type: "error",
      });
    }
  };

  const updateStats = (statistics) => {
    const stats = [
      { label: "Total Trips", value: statistics.totalTrips || 0 },
      { label: "Completed", value: statistics.completedTrips || 0 },
      { label: "Pending", value: statistics.pendingTrips || 0 },
    ];
    setTripStats({
      stats,
      totalRevenue: statistics?.totalRevenue || 0,
    });
  };

  const handleApplyFilters = (filters) => {
    fetchData(filters);
    // console.log("Filters being applied:", filters);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Dialog handlers
  const handleCreateTripsClick = () => {
    setDialogOpen(true);
    setDialogLoading(false);
    setDialogSuccess(false);
    setRunTripsStartDate(new Date().toISOString().slice(0, 10));
    setRunTripsEndDate(new Date().toISOString().slice(0, 10));
    setRunTripsRouteType("REGULAR");
    setRunTripsClient("");
    setClientSearch("");
  };

  const handleDialogAccept = async () => {
    setDialogLoading(true);
    setDialogSuccess(false);
    setDialogApiResult(null);
    console.log("Creating trips with payload:", {
      date: runTripsDate,
      route_type: runTripsRouteType,
      client: runTripsClient,
    });
    try {
      const payload = {
        start_date: runTripsStartDate,
        end_date: runTripsEndDate,
        route_type: runTripsRouteType,
        client: runTripsClient,
      };
      const response = await triggerTripCreation(token, payload);
      console.log("API response:", response);
      setDialogApiResult(response?.data || response);
      setDialogLoading(false);
      setDialogSuccess(true);
    } catch (error) {
      setDialogApiResult({
        status: "error",
        message: error?.message || "Failed to create trips.",
      });
      setDialogLoading(false);
      setDialogSuccess(true);
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDialogLoading(false);
    setDialogSuccess(false);
  };

  // Filtered clients for search
  const filteredClients = clients.filter((client) =>
    client.name?.toLowerCase().includes(clientSearch.toLowerCase())
  );

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader
          variant="gradient"
          color="gray"
          className="mb-8 p-2 sm:p-6 flex items-center justify-between flex-wrap gap-2"
        >
          <Typography variant="h6" color="white">
            Trips
          </Typography>
          <button
            className="bg-gray-700 text-white px-4 py-2 rounded shadow hover:bg-gray-800 transition"
            onClick={handleCreateTripsClick}
          >
            Create Trips
          </button>
        </CardHeader>
        <CardBody className="px-2 sm:px-6 pt-0 pb-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
            </div>
          ) : null}
          {alert.status ? (
            <div className="w-full sm:w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}
          <TripFilters onApplyFilters={handleApplyFilters} />
          <TripStats stats={tripStats} />
          <div className="overflow-x-auto">
            <TripsTable trips={filteredTrips} statistics={tripStats} />
          </div>
        </CardBody>
      </Card>

      <Dialog open={dialogOpen} handler={handleDialogClose} size="xs">
        <DialogHeader className="pb-0">
          {dialogSuccess ? "Trips Created" : "Create trips for the period"}
        </DialogHeader>
        <DialogBody>
          {dialogLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base">
                Running trips, please wait...
              </Typography>
            </div>
          ) : dialogSuccess ? (
            <div>
              <Typography variant="small" className="text-green-700">
                Trips creation complete!
              </Typography>
              {dialogApiResult && (
                <div className="mt-2 text-sm bg-gray-50 rounded p-3">
                  {dialogApiResult.status === "success" ? (
                    <div>
                      <Typography
                        variant="small"
                        className="text-green-700 font-semibold mb-1"
                      >
                        {dialogApiResult.message ||
                          "Trips created successfully!"}
                      </Typography>
                      {dialogApiResult.bookingsProcessed !== undefined && (
                        <div className="mb-1">
                          Bookings Processed:{" "}
                          <span className="font-medium">
                            {dialogApiResult.bookingsProcessed}
                          </span>
                        </div>
                      )}
                      {dialogApiResult.tripsCreatedOrUpdated !== undefined && (
                        <div className="mb-1">
                          Trips Created/Updated:{" "}
                          <span className="font-medium">
                            {dialogApiResult.tripsCreatedOrUpdated}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <Typography
                        variant="small"
                        className="text-red-700 font-semibold mb-1"
                      >
                        {dialogApiResult.message || "An error occurred."}
                      </Typography>
                    </div>
                  )}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-blue-600 hover:underline">
                      Show Details
                    </summary>
                    <pre className="whitespace-pre-wrap break-words text-xs mt-2">
                      {typeof dialogApiResult === "object"
                        ? JSON.stringify(dialogApiResult, null, 2)
                        : dialogApiResult}
                    </pre>
                  </details>
                </div>
              )}
            </div>
          ) : (
            <form className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  label="Start Date"
                  type="date"
                  value={runTripsStartDate}
                  onChange={(e) => setRunTripsStartDate(e.target.value)}
                  required
                  icon={<i className="fas fa-calendar-alt text-gray-400" />}
                />
                <Input
                  label="End Date"
                  type="date"
                  value={runTripsEndDate}
                  onChange={(e) => setRunTripsEndDate(e.target.value)}
                  required
                  icon={<i className="fas fa-calendar-alt text-gray-400" />}
                />
              </div>
              <Select
                label="Route Type"
                value={runTripsRouteType}
                onChange={(val) => setRunTripsRouteType(val)}
                required
              >
                <Option value="REGULAR">Regular</Option>
                <Option value="SECURITY">Security</Option>
              </Select>
              <div className="relative">
                <Input
                  label="Search Client"
                  value={clientSearch}
                  onChange={(e) => {
                    setClientSearch(e.target.value);
                    setShowClientDropdown(true);
                  }}
                  icon={<i className="fas fa-search text-gray-400" />}
                  className="mb-2"
                  autoComplete="off"
                  onFocus={() => setShowClientDropdown(true)}
                />
                {clientSearch &&
                  showClientDropdown &&
                  filteredClients.length > 0 && (
                    <ul className="absolute z-20 bg-white border border-gray-200 rounded shadow w-full max-h-48 overflow-y-auto mt-1">
                      {filteredClients.map((client) => (
                        <li
                          key={client.id}
                          className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                            runTripsClient === client.id ? "bg-gray-100" : ""
                          }`}
                          onClick={() => {
                            setRunTripsClient(client.id);
                            setClientSearch(client.name);
                            setShowClientDropdown(false);
                          }}
                        >
                          {client.name}
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            </form>
          )}
        </DialogBody>
        <hr className="my-2" />
        <DialogFooter className="flex flex-col gap-2">
          {!dialogLoading && !dialogSuccess && (
            <div className="flex flex-col sm:flex-row gap-2 w-full">
              <Button
                variant="text"
                color="gray"
                onClick={handleDialogClose}
                className="w-full sm:w-1/2"
              >
                Cancel
              </Button>
              <Button
                variant="gradient"
                color="red"
                onClick={handleDialogAccept}
                className="w-full sm:w-1/2"
                disabled={
                  !runTripsStartDate ||
                  !runTripsEndDate ||
                  !runTripsRouteType ||
                  !runTripsClient
                }
              >
                Accept
              </Button>
            </div>
          )}
          {(dialogLoading || dialogSuccess) && (
            <Button
              variant="gradient"
              color="green"
              onClick={handleDialogClose}
              className="w-full"
            >
              Close
            </Button>
          )}
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export default Trips;

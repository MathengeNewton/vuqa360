import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import DispatchTableComponent from "@/widgets/components/reusableComponents/tables/dispatchTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import DispatchFilters from "@/widgets/components/pagecomponents/dispatch/DispatchFilters";
import { fetchActiveDispatch } from "@/apis/trips";
import sendSentryAlert from "@/utils/sentryUtil";

export const AllDispatchComponent = () => {
  const [dispatches, setDispatches] = useState([]);
  const [filteredDispatches, setFilteredDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  // Table headers and columns
  const headers = [
    "Dispatch Code",
    "Vehicle",
    "Vehicle Capacity",
    "Booking Count",
    "Route",
    "Status",
    "Trip date",
    "Session",
    "Cost/KM",
    "Trip Cost",
  ];
  const columns = [
    "dispatchCode",
    "AssignedVehicleRegistration",
    "assignedVehicleCapacity",
    "bookingsCount",
    "routeCode",
    "trip_status",
    "trip_date",
    "leg",
    "cost_per_km",
    "total_cost",
  ];

  // Fetch all dispatches
  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: "", type: "" });
      setLoading(true);
      const token = localStorage.getItem("token");
      const data = await fetchActiveDispatch(token, filters);
      if (data) {
        setDispatches(data.data || []);
        setFilteredDispatches(data.data || []);
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message: "We are having trouble fetching dispatch data. Try again.",
          type: "error",
        });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching dispatch data. Try again.",
        type: "error",
      });
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Universal filter handler (like BookingFilters)
  const handleApplyFilters = (filters) => {
    fetchData(filters);
  };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader
          variant="gradient"
          color="gray"
          className="mb-8 p-6 flex items-center justify-between"
        >
          <Typography variant="h6" color="white">
            Dispatch
          </Typography>
        </CardHeader>
        <CardBody className="px-6 pt-0 pb-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
            </div>
          ) : null}
          {alert.status ? (
            <div className="w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}
          <DispatchFilters onApplyFilters={handleApplyFilters} />
          <div className="overflow-x-scroll">
            <DispatchTableComponent
              headers={headers}
              columns={columns}
              data={filteredDispatches}
              sortableColumns={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
              titleColumnIndex={0}
              searchEnabled={true}
              titleClickable={false}
              settingsColumn={true}
              hideCreateButton={true}
              fetchData={fetchData}
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AllDispatchComponent;

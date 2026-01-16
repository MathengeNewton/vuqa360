import React, { useState, useEffect } from "react";
import {
  Input,
  Button,
  Dialog,
  IconButton,
  Typography,
  DialogBody,
  DialogHeader,
  DialogFooter,
  Card,
  CardBody,
  Select,
  Option,
} from "@material-tailwind/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { fetchUnassignedResources } from "@/apis/trips";

export function ConfirmBookingsModal({
  openConfirmDialog,
  toggleDialog,
  selectedDispatches,
  handleRemoveDispatch,
  handleTripBreakFunc,
  autoBreak,
  handleConfirmDispatches,
  handleReverseBreak,
  setModalAlert,
  vehicles,
  handleSelectChange,
}) {
  const [loading, setLoading] = useState(false);
  const [availableVehicles, setAvailableVehicles] = useState([]);
  const [manualBreakValues, setManualBreakValues] = useState({});
  const [vehicleSearches, setVehicleSearches] = useState({});

  const handleBreakTrip = async (dispatch) => {
    const count = parseInt(manualBreakValues[dispatch.id]) || 0;
    const maxBookings = dispatch.bookingsCount;

    if (count <= 0 || count >= maxBookings) {
      setModalAlert({
        status: true,
        message: `Please enter a value between 1 and ${maxBookings - 1}`,
        type: "error",
      });
      return;
    }

    setLoading(true);
    try {
      const brokenDispatch = {
        bookingsCount: count,
        parentDispatchId: dispatch.id,
        stages_affected: [],
        vehicle_id: "",
      };

      dispatch.bookingsCount = maxBookings - count;
      dispatch.brokenDispatch = brokenDispatch;

      setManualBreakValues((prev) => ({ ...prev, [dispatch.id]: "" }));
    } catch (error) {
      setModalAlert({ status: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleManualBreakChange = (dispatchId, value) => {
    setManualBreakValues((prev) => ({ ...prev, [dispatchId]: value }));
  };

  const handleBrokenVehicleChange = (dispatchId, value) => {
    const dispatchIndex = selectedDispatches.findIndex(
      (d) => d.id === dispatchId
    );
    if (dispatchIndex !== -1) {
      selectedDispatches[dispatchIndex].brokenDispatch.vehicle_id = value;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const records = await fetchUnassignedResources(token);
        if (records?.unallocatedVehicles) {
          setAvailableVehicles(records.unallocatedVehicles);
        }
      } catch (error) {
        setModalAlert({
          status: true,
          message: "Failed to fetch available vehicles",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Dialog
      open={openConfirmDialog}
      handler={toggleDialog}
      size="xl"
      className="max-h-[90vh] overflow-y-auto"
    >
      <DialogHeader className="border-b border-blue-gray-100">
        <div className="flex items-center justify-between w-full">
          <div>
            <Typography variant="h4" color="blue-gray">
              Confirm Trip Dispatch
            </Typography>
            <Typography variant="small" className="text-gray-600">
              Review and confirm selected trip dispatches
            </Typography>
          </div>
          <IconButton
            variant="text"
            size="sm"
            onClick={toggleDialog}
            className="!absolute right-4 top-4"
          >
            <XMarkIcon className="h-5 w-5" />
          </IconButton>
        </div>
      </DialogHeader>

      <DialogBody className="py-10 px-6 ">
        <div className="space-y-6">
          {selectedDispatches.map((dispatch) => (
            <Card
              key={dispatch.id}
              className="shadow-sm border border-blue-gray-50"
            >
              <CardBody className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                  {/* Route Info */}
                  <div>
                    <Typography
                      variant="small"
                      className="font-semibold text-blue-gray-600 mb-1"
                    >
                      Route
                    </Typography>
                    <Typography variant="paragraph" className="font-medium">
                      {dispatch.routeCode}
                    </Typography>
                  </div>

                  {/* Bookings */}
                  <div>
                    <Typography
                      variant="small"
                      className="font-semibold text-blue-gray-600 mb-1"
                    >
                      Bookings
                    </Typography>
                    <Typography variant="paragraph" className="font-medium">
                      {dispatch.bookingsCount}
                    </Typography>
                  </div>

                  {/* Vehicle Assignment */}
                  <div>
                    <Typography
                      variant="small"
                      className="font-semibold text-blue-gray-600 mb-1"
                    >
                      Vehicle
                    </Typography>
                    <div className="relative">
                      <Input
                        size="sm"
                        label="Search Vehicle"
                        value={vehicleSearches[dispatch.id] || ""}
                        onChange={(e) => {
                          setVehicleSearches((prev) => ({
                            ...prev,
                            [dispatch.id]: e.target.value,
                          }));
                        }}
                        className="!min-w-[180px]"
                      />
                      {vehicleSearches[dispatch.id] && (
                        <Card className="absolute z-50 w-full mt-1 max-h-[200px] shadow-lg">
                          <CardBody className="p-2">
                            {availableVehicles
                              .filter(
                                (vehicle) =>
                                  vehicle.registration
                                    .toLowerCase()
                                    .includes(
                                      vehicleSearches[dispatch.id].toLowerCase()
                                    ) ||
                                  vehicle.fleet_number
                                    .toLowerCase()
                                    .includes(
                                      vehicleSearches[dispatch.id].toLowerCase()
                                    )
                              )
                              .map((vehicle) => (
                                <div
                                  key={vehicle.id}
                                  className="p-2 hover:bg-blue-gray-50 cursor-pointer rounded"
                                  onClick={() => {
                                    handleSelectChange(dispatch, vehicle.id);
                                    setVehicleSearches((prev) => ({
                                      ...prev,
                                      [dispatch.id]: "",
                                    }));
                                  }}
                                >
                                  {vehicle.registration} -{" "}
                                  {vehicle.fleet_number}
                                </div>
                              ))}
                          </CardBody>
                        </Card>
                      )}
                      {dispatch.vehicle_id && (
                        <Typography
                          variant="small"
                          className="mt-1 text-blue-gray-600"
                        >
                          Selected:{" "}
                          {availableVehicles.find(
                            (v) => v.id === dispatch.vehicle_id
                          )?.registration || "Vehicle"}
                        </Typography>
                      )}
                    </div>
                  </div>

                  {/* Break Trip */}
                  <div>
                    <Typography
                      variant="small"
                      className="font-semibold text-blue-gray-600 mb-1"
                    >
                      Break Trip
                    </Typography>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        size="sm"
                        min="1"
                        max={dispatch.bookingsCount - 1}
                        value={manualBreakValues[dispatch.id] || ""}
                        onChange={(e) =>
                          handleManualBreakChange(dispatch.id, e.target.value)
                        }
                        placeholder="Bookings to move"
                        className="!min-w-[120px]"
                      />
                      <Button
                        variant="gradient"
                        color="blue-gray"
                        onClick={() => handleBreakTrip(dispatch)}
                      >
                        Split
                      </Button>
                    </div>
                  </div>

                  {/* Remove Dispatch */}
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      variant="text"
                      color="red"
                      onClick={() => handleRemoveDispatch(dispatch.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>

                {/* Broken Dispatch Info */}
                {dispatch.brokenDispatch && (
                  <div className="mt-4 pl-4 border-l-4 border-blue-100">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div>
                        <Typography
                          variant="small"
                          className="font-semibold text-blue-gray-600 mb-1"
                        >
                          New Dispatch
                        </Typography>
                        <Typography variant="small" className="text-gray-700">
                          {dispatch.brokenDispatch.bookingsCount} bookings
                        </Typography>
                      </div>

                      <div>
                        <Typography
                          variant="small"
                          className="font-semibold text-blue-gray-600 mb-1"
                        >
                          Assign Vehicle
                        </Typography>
                        <div className="relative">
                          <Input
                            size="sm"
                            label="Search Vehicle"
                            value={
                              vehicleSearches[`broken_${dispatch.id}`] || ""
                            }
                            onChange={(e) => {
                              setVehicleSearches((prev) => ({
                                ...prev,
                                [`broken_${dispatch.id}`]: e.target.value,
                              }));
                            }}
                            className="!min-w-[180px]"
                          />
                          {vehicleSearches[`broken_${dispatch.id}`] && (
                            <Card className="absolute z-50 w-full mt-1 max-h-[200px] shadow-lg">
                              <CardBody className="p-2">
                                {availableVehicles
                                  .filter(
                                    (vehicle) =>
                                      vehicle.registration
                                        .toLowerCase()
                                        .includes(
                                          vehicleSearches[
                                            `broken_${dispatch.id}`
                                          ].toLowerCase()
                                        ) ||
                                      vehicle.fleet_number
                                        .toLowerCase()
                                        .includes(
                                          vehicleSearches[
                                            `broken_${dispatch.id}`
                                          ].toLowerCase()
                                        )
                                  )
                                  .map((vehicle) => (
                                    <div
                                      key={vehicle.id}
                                      className="p-2 hover:bg-blue-gray-50 cursor-pointer rounded"
                                      onClick={() => {
                                        handleBrokenVehicleChange(
                                          dispatch.id,
                                          vehicle.id
                                        );
                                        setVehicleSearches((prev) => ({
                                          ...prev,
                                          [`broken_${dispatch.id}`]: "",
                                        }));
                                      }}
                                    >
                                      {vehicle.registration} -{" "}
                                      {vehicle.fleet_number}
                                    </div>
                                  ))}
                              </CardBody>
                            </Card>
                          )}
                          {dispatch.brokenDispatch.vehicle_id && (
                            <Typography
                              variant="small"
                              className="mt-1 text-blue-gray-600"
                            >
                              Selected:{" "}
                              {availableVehicles.find(
                                (v) =>
                                  v.id === dispatch.brokenDispatch.vehicle_id
                              )?.registration || "Vehicle"}
                            </Typography>
                          )}
                        </div>
                      </div>

                      <div>
                        <Typography
                          variant="small"
                          className="font-semibold text-blue-gray-600 mb-1"
                        >
                          Affected Stages
                        </Typography>
                        <Typography variant="small" className="text-gray-700">
                          {dispatch.brokenDispatch.stages_affected?.join(
                            ", "
                          ) || "None"}
                        </Typography>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="text"
                          color="blue-gray"
                          onClick={() => handleReverseBreak(dispatch)}
                        >
                          Undo
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      </DialogBody>

      <DialogFooter>
        <Button
          variant="gradient"
          color="blue"
          onClick={handleConfirmDispatches}
          loading={loading}
        >
          Confirm Dispatches
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

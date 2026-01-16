import React, { useState, useEffect } from "react";
import {
  Button,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Spinner,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
  Card,
  CardBody,
  Typography,
  IconButton,
} from "@material-tailwind/react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
  UsersIcon,
  ArrowUturnLeftIcon,
  CheckCircleIcon,
  PaperAirplaneIcon,
  ExclamationTriangleIcon,
  TruckIcon,
} from "@heroicons/react/24/outline";
import {
  fetchTripDispatch,
  fetchTripBookings,
  processTrip,
} from "@/apis/trips";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchUnassignedResources } from "@/apis/trips";
import CreateDispatchModal from "@/widgets/modals/createDispatchModal";

function BookingMoveMenu({
  booking,
  currentDispatchId,
  dispatches,
  deletedDispatchIds,
  onMove,
}) {
  const otherDispatches = dispatches.filter(
    (d) => d.id !== currentDispatchId && !deletedDispatchIds.includes(d.id)
  );
  return (
    <Menu placement="bottom-end">
      <MenuHandler>
        <Button
          size="sm"
          variant="outlined"
          color="blue"
          className="text-xs px-3 py-1.5 border-blue-500 hover:bg-blue-50 rounded-lg"
        >
          <ArrowUturnLeftIcon className="h-3 w-3 mr-1" />
          Move
        </Button>
      </MenuHandler>
      <MenuList className="w-72 bg-white shadow-xl border border-gray-200 rounded-xl p-2">
        {otherDispatches.map((d) => (
          <MenuItem
            key={d.id}
            onClick={() => onMove(booking, currentDispatchId, d.id)}
            className="text-sm hover:bg-gray-50 rounded-lg p-2"
          >
            <div className="flex flex-col">
              <span className="font-medium text-gray-800">
                To {d.routeCode}
              </span>
              <span className="text-gray-500 text-xs">
                Dispatch: {d.dispatchCode}
              </span>
            </div>
          </MenuItem>
        ))}
        {currentDispatchId && (
          <MenuItem
            onClick={() => onMove(booking, currentDispatchId, null)}
            className="text-sm hover:bg-gray-50 rounded-lg p-2"
          >
            <span className="text-gray-600 font-medium">To Unassigned</span>
          </MenuItem>
        )}
      </MenuList>
    </Menu>
  );
}

export function ProcessTrip() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [dispatches, setDispatches] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const initialBookingsRef = React.useRef([]);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    dispatchId: null,
  });
  const [deletedDispatchIds, setDeletedDispatchIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [error, setError] = useState(null);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [vehicles, setVehicles] = useState([]);
  const [showCreateDispatchModal, setShowCreateDispatchModal] = useState(false);
  const [pendingDispatchId, setPendingDispatchId] = useState(null);
  const [processing, setProcessing] = useState(false);
  const token = localStorage.getItem("token");

  const fetchVehicleData = async () => {
    try {
      const records = await fetchUnassignedResources(token);
      if (records?.unallocatedVehicles) {
        setVehicles(records.unallocatedVehicles);
      }
    } catch (error) {
      setAlert({
        status: true,
        message: "Failed to fetch available vehicles",
        type: "error",
      });
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dispatchRecords, bookingRecords] = await Promise.all([
        fetchTripDispatch(token, id),
        fetchTripBookings(token, id),
      ]);
      if (!dispatchRecords || !bookingRecords) {
        throw new Error("Failed to fetch trip data");
      }

      // Normalize dispatch data to match expected format
      const normalizedDispatches = dispatchRecords.map((d) => ({
        id: d.id,
        routeCode: d.routeCode,
        dispatchCode: d.dispatchCode,
        vehicle: {
          id: d.vehicleId || null,
          registration: d.vehicleRegistration || "Unknown",
          capacity: d.vehicleCapacity || 0,
        },
        bookingsCount: d.bookingsCount || 0,
      }));

      setDispatches(normalizedDispatches);
      setAllBookings(bookingRecords.bookings || []);
      initialBookingsRef.current = (bookingRecords.bookings || []).map((b) => ({
        id: b.id,
        dispatch_id: b.dispatch_id || null,
      }));
    } catch (e) {
      setError(e.message || "Error loading trip data");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    fetchVehicleData();
  }, [id]);

  const moveBooking = (booking, fromDispatchId, toDispatchId) => {
    setAllBookings((prevBookings) =>
      prevBookings.map((b) =>
        b.id === booking.id ? { ...b, dispatch_id: toDispatchId } : b
      )
    );
  };

  const handleDeleteDispatch = (dispatchId) => {
    setDeleteDialog({ open: true, dispatchId });
  };

  const handleProcessTrip = async () => {
    setProcessing(true);
    const token = localStorage.getItem("token");
    const initialMap = new Map(
      initialBookingsRef.current.map((b) => [b.id, b.dispatch_id])
    );
    const bookingsToUpdate = allBookings
      .filter((b) => initialMap.get(b.id) !== (b.dispatch_id || null))
      .map((b) => ({ booking_id: b.id, dispatch_id: b.dispatch_id || null }));
    const dispatchesToDelete = deletedDispatchIds;
    const dispatchesToCreate = dispatches
      .filter((d) => d.id && d.id.startsWith("virtual-"))
      .map((d) => ({
        id: d.id,
        routeCode: d.routeCode,
        tripId: id,
        dispatchCode: d.dispatchCode,
        vehicle: d.vehicle.id ?? null,
      }));
    try {
      const result = await processTrip(token, {
        bookingsToUpdate,
        dispatchesToDelete,
        dispatchesToCreate,
      });
      if (result) {
        setAlert({
          status: true,
          message: "Trip processed successfully!",
          type: "success",
        });
        setTimeout(() => navigate(-1), 1200);
      } else {
        setAlert({
          status: true,
          message: "Error processing trip. Please try again.",
          type: "error",
        });
      }
    } catch (e) {
      setAlert({
        status: true,
        message: "Error processing trip. Please try again.",
        type: "error",
      });
    } finally {
      setProcessing(false);
      setConfirmDialog(false);
    }
  };

  const confirmDeleteDispatch = () => {
    setDeletedDispatchIds([...deletedDispatchIds, deleteDialog.dispatchId]);
    setDeleteDialog({ open: false, dispatchId: null });
  };
  const undoDeleteDispatch = (dispatchId) => {
    setDeletedDispatchIds(deletedDispatchIds.filter((id) => id !== dispatchId));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] bg-white">
        <div className="flex flex-col items-center space-y-4">
          <Spinner className="h-12 w-12 text-blue-500" />
          <Typography className="text-gray-600 font-medium">
            Loading trip data...
          </Typography>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] bg-white">
        <div className="text-center p-8">
          <Typography variant="h5" color="red" className="mb-4 font-bold">
            Oops! Something went wrong.
          </Typography>
          <Typography className="text-gray-600 mb-6">{error}</Typography>
          <Button
            onClick={fetchData}
            variant="gradient"
            color="red"
            className="shadow-lg rounded-lg"
          >
            Retry Loading
          </Button>
        </div>
      </div>
    );
  }

  const hasUnassigned = allBookings.filter((b) => !b.dispatch_id).length > 0;
  const unassignedCount = allBookings.filter((b) => !b.dispatch_id).length;

  return (
    <div className="min-h-screen bg-white py-6 px-4 sm:px-6 lg:px-8">
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}

      {/* Back Button - Original Style */}
      <div className="mb-4">
        <button
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded transition-colors"
          onClick={() => navigate(-1)}
        >
          Back
        </button>
      </div>

      {/* Header */}
      <div className="mb-8 bg-white rounded-2xl p-6 shadow-xl border border-gray-200">
        <Typography
          variant="h3"
          color="blue-gray"
          className="font-bold text-2xl"
        >
          Process Trip
        </Typography>
        <Typography
          variant="small"
          color="blue-gray"
          className="font-medium opacity-80 mt-1"
        >
          Assign bookings to dispatches
        </Typography>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Unassigned Bookings */}
        <div className="lg:col-span-1">
          <Card className="h-full shadow-2xl border border-orange-200/50 bg-white">
            <CardBody className="p-6 flex flex-col h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-orange-100 rounded-xl border border-orange-200">
                  <UsersIcon className="h-5 w-5 text-orange-600" />
                </div>
                <Typography variant="h5" color="orange" className="font-bold">
                  Unassigned ({unassignedCount})
                </Typography>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3">
                {unassignedCount === 0 ? (
                  <div className="text-center py-12 bg-gray-50 rounded-xl">
                    <Typography className="text-gray-400">
                      No unassigned bookings.
                    </Typography>
                  </div>
                ) : (
                  allBookings
                    .filter((b) => !b.dispatch_id)
                    .map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 hover:border-orange-300"
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                            <UserIcon className="h-5 w-5 text-orange-600" />
                          </div>
                          <Typography className="font-semibold text-gray-800">
                            {booking.passengerName}
                          </Typography>
                        </div>
                        <BookingMoveMenu
                          booking={booking}
                          currentDispatchId={null}
                          dispatches={dispatches}
                          deletedDispatchIds={deletedDispatchIds}
                          onMove={moveBooking}
                        />
                      </div>
                    ))
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Dispatches */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-2xl border border-blue-200/50 bg-white">
            <CardBody className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-xl border border-blue-200">
                    <PaperAirplaneIcon className="h-5 w-5 text-blue-600" />
                  </div>
                  <Typography variant="h5" color="blue" className="font-bold">
                    Dispatches ({dispatches.length})
                  </Typography>
                </div>
                <Button
                  variant="gradient"
                  color="blue"
                  onClick={() => {
                    const placeholderId = `virtual-${Date.now()}`;
                    setPendingDispatchId(placeholderId);
                    setShowCreateDispatchModal(true);
                  }}
                  className="shadow-lg hover:shadow-xl transition-all flex items-center gap-2 px-6 py-3 rounded-xl"
                >
                  <PlusIcon className="h-4 w-4" />
                  Create Dispatch
                </Button>
              </div>

              <CreateDispatchModal
                open={showCreateDispatchModal}
                onClose={() => setShowCreateDispatchModal(false)}
                vehicles={vehicles}
                onConfirm={(vehicle) => {
                  if (!vehicle) return;
                  setDispatches((prev) => [
                    ...prev,
                    {
                      id: pendingDispatchId,
                      routeCode: "New",
                      dispatchCode: "Virtual",
                      vehicle,
                      isVirtual: true,
                    },
                  ]);
                  setShowCreateDispatchModal(false);
                  setPendingDispatchId(null);
                }}
              />

              {dispatches.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 rounded-2xl">
                  <Typography className="text-gray-500 mb-4 font-medium">
                    No dispatches created yet
                  </Typography>
                  <Button
                    variant="gradient"
                    color="blue"
                    className="shadow-lg rounded-xl"
                  >
                    Create Your First Dispatch
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                  {dispatches.map((dispatch, index) => {
                    const isDeleted = deletedDispatchIds.includes(dispatch.id);
                    const bookingsForDispatch = allBookings.filter(
                      (b) => b.dispatch_id === dispatch.id
                    );
                    return (
                      <Card
                        key={dispatch.id}
                        className={`shadow-lg hover:shadow-2xl transition-all duration-300 border rounded-xl ${
                          isDeleted
                            ? "border-red-300/50 bg-gray-50"
                            : index % 2 === 0
                            ? "border-blue-300/50 bg-gray-50"
                            : "border-purple-300/50 bg-gray-50"
                        }`}
                      >
                        <CardBody className="p-5">
                          <div className="flex justify-between items-start mb-4 gap-3">
                            <div className="flex-1">
                              <Typography className="font-bold text-lg text-gray-800 mb-1 flex items-center gap-2">
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                    isDeleted
                                      ? "bg-red-100 text-red-700"
                                      : "bg-blue-100 text-blue-700"
                                  }`}
                                >
                                  {dispatch.routeCode}
                                </span>
                                Dispatch: {dispatch.dispatchCode}
                              </Typography>
                              <Typography className="text-sm text-gray-600 flex items-center gap-1">
                                <TruckIcon className="h-4 w-4 text-gray-500" />
                                {dispatch.vehicle?.registration || "Unknown"} (
                                {dispatch.vehicle?.capacity || 0} seats)
                              </Typography>
                              <Typography
                                className={`text-sm font-semibold mt-1 flex items-center gap-1 ${
                                  isDeleted ? "text-red-600" : "text-green-600"
                                }`}
                              >
                                {isDeleted ? (
                                  <>
                                    <ExclamationTriangleIcon className="h-4 w-4" />
                                    Marked for Deletion
                                  </>
                                ) : (
                                  <>
                                    <UsersIcon className="h-4 w-4" />
                                    {bookingsForDispatch.length} Bookings
                                  </>
                                )}
                              </Typography>
                            </div>
                            {bookingsForDispatch.length === 0 &&
                              (isDeleted ? (
                                <IconButton
                                  color="green"
                                  className="bg-green-500/20 hover:bg-green-500/30 border border-green-300/50 rounded-lg"
                                  onClick={() =>
                                    undoDeleteDispatch(dispatch.id)
                                  }
                                >
                                  <ArrowUturnLeftIcon className="h-4 w-4" />
                                </IconButton>
                              ) : (
                                <IconButton
                                  color="red"
                                  className="bg-red-500/20 hover:bg-red-500/30 border border-red-300/50 rounded-lg"
                                  onClick={() =>
                                    handleDeleteDispatch(dispatch.id)
                                  }
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </IconButton>
                              ))}
                          </div>

                          {bookingsForDispatch.length === 0 ? (
                            <div className="text-center py-8 bg-gray-100 rounded-xl border border-dashed border-gray-300/50">
                              <Typography className="text-gray-400">
                                No bookings in this dispatch.
                              </Typography>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {bookingsForDispatch.map((booking) => (
                                <div
                                  key={booking.id}
                                  className="flex items-center justify-between p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 hover:border-blue-300"
                                >
                                  <div className="flex items-center space-x-3">
                                    <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
                                      <UserIcon className="h-4 w-4 text-green-600" />
                                    </div>
                                    <Typography className="font-semibold text-gray-800">
                                      {booking.passengerName}
                                    </Typography>
                                  </div>
                                  <BookingMoveMenu
                                    booking={booking}
                                    currentDispatchId={dispatch.id}
                                    dispatches={dispatches}
                                    deletedDispatchIds={deletedDispatchIds}
                                    onMove={moveBooking}
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Confirm Button - Fixed Position */}
          {!loading && (
            <div className="fixed bottom-6 right-6 lg:bottom-12 lg:right-8 z-50">
              <Button
                color={hasUnassigned ? "gray" : "green"}
                size="lg"
                onClick={() => setConfirmDialog(true)}
                disabled={hasUnassigned || processing}
                loading={processing}
                className={`flex items-center gap-2 shadow-2xl hover:shadow-3xl transition-all duration-300 px-8 py-4 rounded-2xl text-base font-bold transform hover:scale-105 ${
                  hasUnassigned
                    ? "opacity-70 cursor-not-allowed from-gray-400 to-gray-500"
                    : "from-green-500 to-emerald-600 text-white"
                }`}
              >
                {processing ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <>
                    <CheckCircleIcon className="h-5 w-5" />
                    {hasUnassigned
                      ? `Assign ${unassignedCount} More`
                      : "Confirm Trip Processing"}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialog.open}
        handler={() => setDeleteDialog({ open: false, dispatchId: null })}
        size="sm"
        className="rounded-2xl shadow-2xl"
      >
        <DialogHeader className="flex flex-col items-start gap-1 bg-red-50 p-4 rounded-t-2xl">
          <Typography variant="h5" color="red" className="font-bold">
            Delete Dispatch
          </Typography>
          <Typography className="text-gray-600 text-sm">
            This cannot be undone.
          </Typography>
        </DialogHeader>
        <DialogBody className="py-6">
          <Typography className="text-gray-700">
            Are you sure you want to delete this dispatch? All associated
            bookings will be unassigned.
          </Typography>
        </DialogBody>
        <DialogFooter className="justify-start gap-3 p-4 bg-gray-50 rounded-b-2xl">
          <Button
            variant="outlined"
            color="gray"
            onClick={() => setDeleteDialog({ open: false, dispatchId: null })}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            color="red"
            onClick={confirmDeleteDispatch}
            className="rounded-xl shadow-lg"
          >
            Delete
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog
        open={confirmDialog}
        handler={() => setConfirmDialog(false)}
        size="sm"
        className="rounded-2xl shadow-2xl"
      >
        <DialogHeader className="flex flex-col items-start gap-1 bg-green-50 p-4 rounded-t-2xl">
          <Typography variant="h5" color="green" className="font-bold">
            Confirm Trip Processing
          </Typography>
          <Typography className="text-gray-600 text-sm">
            Finalize all dispatches and bookings
          </Typography>
        </DialogHeader>
        <DialogBody className="py-6">
          <Typography className="text-gray-700">
            Are you sure you want to process this trip? This will finalize all
            dispatches and bookings.
          </Typography>
        </DialogBody>
        <DialogFooter className="justify-start gap-3 p-4 bg-gray-50 rounded-b-2xl">
          <Button
            variant="outlined"
            color="gray"
            onClick={() => setConfirmDialog(false)}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            color="green"
            onClick={handleProcessTrip}
            disabled={processing}
            loading={processing}
            className="rounded-xl shadow-lg"
          >
            {processing ? "Processing..." : "Confirm"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export default ProcessTrip;

import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
  Button,
  Input,
  Spinner,
  Checkbox,
} from "@material-tailwind/react";
import {
  ChevronUpDownIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import {
  confrmDispatches,
  breakDispatchFunction,
  recoverDispatch,
} from "@/apis/trips";
import GeneralAlert from "@/widgets/alerts/general";
import { ConfirmBookingsModal } from "@/widgets/modals/confirmBookings";
// import sendSentryAlert from "@/utils/sentryUtil";

const formatDate = (dateString) => {
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    // hour: '2-digit',
    // minute: '2-digit',
  };

  const date = new Date(dateString);
  if (isNaN(date)) return dateString;

  return date.toLocaleString("en-GB", options).replace(",", "");
};

export const DispatchTableComponent = ({
  headers,
  columns,
  data,
  sortableColumns,
  searchEnabled,
  settingsColumn,
  id,
  fetchData,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDispatches, setSelectedDispatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [modalAlert, setModalAlert] = useState({
    status: false,
    message: "",
    type: "",
  });
  const [vehicles, setVehicles] = useState([]);
  const rowsPerPage = 10;
  const navigate = useNavigate();

  const closeModal = () => setOpenConfirmDialog(false);
  const toggleDialog = () => {
    setOpenConfirmDialog(!isDialogOpen);
  };

  const handleOpenEdit = (record) => {
    navigate(`/dashboard/dispatch/${record.id}`);
  };

  const handleRowSelection = (bookingId) => {
    setSelectedRows((prevSelectedRows) => {
      const isSelected = prevSelectedRows.includes(bookingId);
      const newSelectedRows = isSelected
        ? prevSelectedRows.filter((rowId) => rowId !== bookingId)
        : data.find((row) => row.id === bookingId)?.is_confirmed === false
        ? [...prevSelectedRows, bookingId]
        : prevSelectedRows;

      // Update the selected dispatches in the parent component
      if (setSelectedDispatches) {
        const selectedData = data.filter((item) =>
          newSelectedRows.includes(item.id)
        );
        setSelectedDispatches(selectedData);
      }

      return newSelectedRows;
    });
  };

  const handleSelectAll = () => {
    const allSelected = selectedRows.length === data.length;
    const newSelectedRows = allSelected
      ? []
      : data.filter((row) => row.is_confirmed === false).map((row) => row.id);

    setSelectedRows(newSelectedRows);

    // Update the selected dispatches in the parent component
    if (setSelectedDispatches) {
      const selectedData = allSelected ? [] : data;
      setSelectedDispatches(selectedData);
    }
  };

  const requestSort = (key) => {
    let direction = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleRemoveDispatch = (dispatchIdToRemove) => {
    setSelectedDispatches((prev) =>
      prev.filter((dispatch) => dispatch.id !== dispatchIdToRemove)
    );
  };

  const sortedData = () => {
    if (!sortConfig.key) {
      return data;
    }
    return [...data].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const filteredData = sortedData().filter((row) =>
    Object.values(row).some(
      (value) =>
        typeof value === "string" &&
        value.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleTripBreak = (oldDispatch, newDispatch) => {
    const replacerDispatch = {
      ...oldDispatch,
      brokenDispatch: newDispatch,
    };
    setSelectedDispatches((prevDispatches) =>
      prevDispatches.map((dispatch) =>
        dispatch.id === oldDispatch.id ? replacerDispatch : dispatch
      )
    );
  };

  const handleConfirmDispatches = async (e) => {
    try {
      const token = localStorage.getItem("token");

      const confirmTripDispatch = await confrmDispatches(
        token,
        selectedDispatches
      );
      if (confirmTripDispatch && confirmTripDispatch.status) {
        setAlert({
          status: true,
          message: confirmTripDispatch.res,
          type: "success",
        });
        setLoading(false);
        setSelectedDispatches([]);
        setOpenConfirmDialog(!isDialogOpen);
        fetchData();
      } else {
        setAlert({
          status: true,
          message: "Failed to process request.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error creating dispatch:", error);
      setAlert({
        status: true,
        message: error.message,
        type: "error",
      });
      setLoading(false);
      toggleDialog();
    }
  };

  const RecoverDispatchFunction = async (id) => {
    try {
      setLoading();
      const token = localStorage.getItem("token");
      const confirmTripDispatch = await recoverDispatch(token, id);
      if (confirmTripDispatch && confirmTripDispatch.status) {
        setAlert({
          status: true,
          message: confirmTripDispatch.res,
          type: "success",
        });
        setLoading(false);
        fetchData();
      } else {
        setAlert({
          status: true,
          message: "Failed to process request.",
          type: "error",
        });
      }
    } catch (error) {
      console.error("Error recovering dispatch:", error);
      setAlert({
        status: true,
        message: error.message,
        type: "error",
      });
      setLoading(false);
    }
  };

  const handleReverseBreak = (dispatch) => {
    const restoredDispatch = {
      ...dispatch,
      bookingsCount:
        dispatch.bookingsCount + dispatch.brokenDispatch.bookingsCount,
      brokenDispatch: undefined,
    };
    setSelectedDispatches((prevDispatches) =>
      prevDispatches.map((d) => (d.id === dispatch.id ? restoredDispatch : d))
    );
  };

  const autoBreak = async () => {
    try {
      const updatedDispatches = selectedDispatches.map((dispatch) => {
        if (dispatch.bookingsCount > dispatch.vehicleCapacity) {
          let excessBookings =
            dispatch.bookingsCount - dispatch.vehicleCapacity;
          let newDispatch = {
            bookingsCount: excessBookings,
            parentDispatchId: dispatch.id,
          };

          return {
            ...dispatch,
            bookingsCount: dispatch.vehicleCapacity,
            brokenDispatch: newDispatch,
          };
        }
        return dispatch;
      });

      setSelectedDispatches(updatedDispatches);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleSelectChange = (passed_dispatch, vehicle_id) => {
    const updatedDispatches = selectedDispatches.map((dispatch) => {
      if (passed_dispatch.id === dispatch.id) {
        return {
          ...dispatch,
          vehicle_id: vehicle_id,
        };
      }
      return dispatch;
    });
    setSelectedDispatches(updatedDispatches);
  };
  const fetchVehiclesData = async () => {
    try {
      const token = localStorage.getItem("token");
      const records = await fetchUnassignedResources(token);
      if (records) {
        console.log("vehiclesvehiclesvehicles:", records);
        setVehicles(records.unallocatedVehicles);
      } else {
        setAlert({
          status: true,
          message: "Unable to fetch records.",
          type: "error",
        });
      }
    } catch (error) {
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching records.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehiclesData();
  }, []);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);

  return (
    <Card className="h-full w-full">
      <CardHeader floated={false} shadow={false} className="rounded-none">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-2 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {searchEnabled && (
              <div className="w-full sm:w-72">
                <Input
                  label="Search"
                  icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            )}
          </div>
          <div className="flex shrink-0 justify-end">
            {selectedRows.length > 0 ? (
              <Button
                className="bg-green-500 w-full sm:w-auto"
                onClick={toggleDialog}
              >
                Confirm Dispatch
              </Button>
            ) : (
              <Button className="bg-gray-400 w-full sm:w-auto" disabled>
                Confirm Dispatch
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardBody className="px-2 sm:px-0 overflow-x-auto">
        {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
        {loading ? (
          <div className="flex justify-center items-center min-h-[300px]">
            <Spinner className="h-8 w-8 text-blue-500" />
          </div>
        ) : (
          <table className="min-w-full table-auto">
            <thead>
              <tr>
                <th className="p-2 sm:p-4">
                  <Checkbox
                    checked={selectedRows.length === data.length}
                    onChange={handleSelectAll}
                  />
                </th>
                {headers.map((header, index) => (
                  <th key={index} className="border-b p-2 sm:p-4 text-left">
                    <div className="flex items-center">
                      <span className="text-xs sm:text-sm">{header}</span>
                      {sortableColumns.includes(columns[index]) && (
                        <ChevronUpDownIcon
                          onClick={() => requestSort(columns[index])}
                          className="h-4 w-4 sm:h-5 sm:w-5 cursor-pointer ml-1"
                        />
                      )}
                    </div>
                  </th>
                ))}
                {settingsColumn && (
                  <th className="border-b p-2 sm:p-4">Confirmed</th>
                )}
                {settingsColumn && (
                  <th className="border-b p-2 sm:p-4">Settings</th>
                )}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-100">
                    <td className="p-2 sm:p-4">
                      <Checkbox
                        checked={selectedRows.includes(row.id)}
                        onChange={() => handleRowSelection(row.id)}
                      />
                    </td>
                    {columns.map((col, colIndex) => (
                      <td
                        key={colIndex}
                        className="border-b p-2 sm:p-4 text-xs sm:text-sm"
                      >
                        {typeof row[col] === "string" &&
                        row[col].match(/^\d{4}-\d{2}-\d{2}T/)
                          ? formatDate(row[col])
                          : row[col]}
                      </td>
                    ))}
                    {settingsColumn && (
                      <td className="border-b p-2 sm:p-4">
                        {row.is_confirmed ? (
                          row.trip_status === "COMPLETED" ? (
                            <Button size="sm" className="w-full sm:w-auto">
                              {" "}
                              Complete{" "}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              color="green"
                              className="w-full sm:w-auto"
                              onClick={() => RecoverDispatchFunction(row.id)}
                            >
                              Recover
                            </Button>
                          )
                        ) : (
                          <Button
                            size="sm"
                            color="red"
                            className="w-full sm:w-auto"
                          >
                            False
                          </Button>
                        )}
                      </td>
                    )}
                    {settingsColumn && (
                      <td className="border-b p-2 sm:p-4">
                        <Button
                          size="sm"
                          onClick={() => handleOpenEdit(row)}
                          className="w-full sm:w-auto"
                        >
                          view
                        </Button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={headers.length + (settingsColumn ? 3 : 1)}
                    className="text-center p-4"
                  >
                    No data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </CardBody>
      <CardFooter className="flex flex-col sm:flex-row items-center justify-between border-t border-blue-gray-200 bg-gray-50 p-2 sm:p-4 gap-4">
        <Typography
          variant="small"
          color="blue-gray"
          className="text-center sm:text-left"
        >
          Page {currentPage} of {totalPages}
        </Typography>
        <div className="flex gap-2 w-full sm:w-auto justify-center sm:justify-end">
          <Button
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="flex-1 sm:flex-none"
          >
            Prev
          </Button>
          <Button
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="flex-1 sm:flex-none"
          >
            Next
          </Button>
        </div>
      </CardFooter>
      {openConfirmDialog && selectedDispatches.length && (
        <div className="fixed inset-0 flex justify-center items-center z-50 bg-black bg-opacity-50">
          <ConfirmBookingsModal
            className="w-full max-w-4xl mx-4"
            openConfirmDialog={openConfirmDialog}
            toggleDialog={closeModal}
            handleRemoveDispatch={handleRemoveDispatch}
            selectedDispatches={selectedDispatches}
            handleTripBreakFunc={handleTripBreak}
            autoBreak={autoBreak}
            handleConfirmDispatches={handleConfirmDispatches}
            modalAlert={modalAlert}
            setModalAlert={setModalAlert}
            handleReverseBreak={handleReverseBreak}
            vehicles={vehicles}
            handleSelectChange={handleSelectChange}
          />
        </div>
      )}
    </Card>
  );
};

export default DispatchTableComponent;

import React, { useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Button,
  Input,
  Card,
  CardBody,
  Typography,
} from "@material-tailwind/react";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function CreateDispatchModal({
  open,
  onClose,
  onConfirm,
  vehicles = [],
  loading = false,
}) {
  const [vehicleSearch, setVehicleSearch] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const filteredVehicles = vehicles.filter(
    (v) =>
      v.registration.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
      v.fleet_number.toLowerCase().includes(vehicleSearch.toLowerCase())
  );

  return (
    <Dialog open={open} handler={onClose} size="sm" className="max-h-[90vh]">
      <DialogHeader className="border-b border-blue-gray-100">
        <div className="flex items-center justify-between w-full">
          <Typography variant="h5">Select Vehicle for Dispatch</Typography>
          <Button variant="text" size="sm" onClick={onClose} className="p-2">
            <XMarkIcon className="h-5 w-5" />
          </Button>
        </div>
      </DialogHeader>
      <DialogBody className="py-6 px-4 relative">
        <Typography variant="small" className="mb-2">
          Search and select a vehicle to assign to this dispatch.
        </Typography>
        <div className="relative">
          <Input
            size="sm"
            label="Search Vehicle"
            value={vehicleSearch}
            onChange={(e) => setVehicleSearch(e.target.value)}
            className="!min-w-[180px]"
          />
          {vehicleSearch.length > 0 && !selectedVehicle && (
            <div className="absolute left-0 right-0 z-20 w-full mt-1 max-h-[200px] bg-white border border-gray-200 rounded shadow-lg overflow-y-auto">
              <div className="p-2">
                {filteredVehicles.length === 0 && (
                  <Typography variant="small" className="text-gray-400">
                    No vehicles found.
                  </Typography>
                )}
                {filteredVehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className={`p-2 hover:bg-blue-gray-50 cursor-pointer rounded`}
                    onClick={() => {
                      setSelectedVehicle(vehicle);
                      setVehicleSearch("");
                    }}
                  >
                    <span className="font-semibold">{vehicle.registration}</span>
                    <span className="ml-2 text-xs text-gray-500">{vehicle.fleet_number}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {selectedVehicle && (
            <div className="mt-2 flex items-center gap-2">
              <div className="p-2 border rounded bg-blue-50 flex-1">
                <Typography variant="small">
                  Selected: <span className="font-bold">{selectedVehicle.registration}</span> ({selectedVehicle.fleet_number})
                </Typography>
              </div>
              <Button
                size="sm"
                variant="text"
                color="red"
                className="ml-2"
                onClick={() => setSelectedVehicle(null)}
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button
          color="blue"
          disabled={!selectedVehicle || loading}
          onClick={() => onConfirm(selectedVehicle)}
        >
          Confirm
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

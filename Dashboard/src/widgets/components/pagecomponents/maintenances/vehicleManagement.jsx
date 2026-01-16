import React, { useState, useEffect } from 'react';
import {
  Card,
  Input,
  Button,
  Typography,
  Select,
  Option,
  Spinner,
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel
} from "@material-tailwind/react";
import GeneralAlert from '@/widgets/alerts/general';
import { updateVehicleFunction, activateDeactivateVehicleFunction,fetchVehicleFunc, fetchAvailableDriversData } from "@/apis/maintenances";
export function VehicleManagement({ id }) {
  const [loading, setLoading] = useState(false);
  const [vehicleData, setVehicleData] = useState({});
  const [drivers, setDrivers ] = useState([])
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [activeTab, setActiveTab] = useState("editDetails");
  const [isActivated, setIsActivated] = useState(vehicleData?.status || false);
  const [errors, setErrors] = useState({});

  async function fetchAvailableDrivers() {
    try {
      const token = localStorage.getItem('token');
        const data = await fetchAvailableDriversData(token);
        setDrivers(data);
    } catch (error) {
        setAlert({ status: true, message: 'Error fetching drivers.', type: 'error' });
    } finally {
        setLoading(false);
    }
}

const fetchData = async () => {
  try {
    const token = localStorage.getItem('token');
    const data = await fetchVehicleFunc(token, id);
    if (data) {
      setVehicleData(data);
    } else {
        setAlert({
            status: true,
            message: "Unable to fetch trips.",
            type: 'error',
        });
    }
  } catch (error) {
    sendSentryAlert(error);
    setAlert({
      status: true,
      message: 'We are having trouble fetching trips.',
      type: 'error',
    });
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
   
    fetchAvailableDrivers()
    fetchData();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setVehicleData({ ...vehicleData, [name]: value });
  };

  const handleSelectChange = (name, value) => {
    setVehicleData({ ...vehicleData, [name]: value });
  };

  const handleInputChangeWithValidation = (e) => {
    const { name, value } = e.target;

    setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));

    if (name === 'registration') {
      const plateNumberPattern = /^[A-Za-z]{3}\d{3}[A-Za-z]{1}$/;
      if (!plateNumberPattern.test(value)) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          registration: 'Invalid plate number format. Expected format: KAA000A'
        }));
      }
    }

    handleInputChange(e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ status: false, message: '', type:'' });
    const token = localStorage.getItem('token');
    try {
      const updateVehicleData = {
        id,
        registration: vehicleData.registration,
        capacity: parseInt(vehicleData.capacity),
        fleet_number: vehicleData.fleet_number,
        driver_id: vehicleData.driver_id,
        status: vehicleData.status,
        ownership: vehicleData.ownership,
        fuel_type: vehicleData.fuel_type,
        make: vehicleData.make,
        model: vehicleData.model,
        current_mileage: parseFloat(vehicleData.current_mileage),
        service_mileage: parseFloat(vehicleData.service_mileage),
        next_inspection: vehicleData.next_inspection,
        km_litre: parseFloat(vehicleData.km_litre),

      };
  
      const updateVehicle = await updateVehicleFunction(token, updateVehicleData);
      if (updateVehicle) {
        setLoading(false);
        setAlert({
          status: true,
          message: 'Vehicle updated successfully.',
          type: 'success',
        });
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message: 'Failed to update vehicle.',
          type: 'error',
        });
      }
    } catch (error) {
      setLoading(false);
      setAlert({
        status: true,
        message: error.response?.data?.message || 'System currently unable to handle your request. Contact Admin.',
        type: 'error',
      });
    }
  };

  const handleToggleActivation = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const updateVehicle = await activateDeactivateVehicleFunction(token, id);
      if (updateVehicle) {
        setLoading(false);
        setAlert({
          status: true,
          message: 'Vehicle updated successfully.',
          type: "success"
        });
        setIsActivated(!isActivated);
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message: 'Failed to update vehicle.',
          type: "error"
        });
      }

    } catch (error) {
      setLoading(false);
      setAlert({
        status: true,
        message: error.response?.data?.message || 'System currently unable to handle your request. Contact Admin.',
        type: "error"
      });
    }
  };

  return (
    <Card color="transparent" shadow={false}>
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value)}>
        <TabsHeader>
          <Tab value="editDetails">Edit Details</Tab>
          <Tab value="activateDeactivate">Activate/Deactivate</Tab>
        </TabsHeader>
          {alert.status ? (
            <div className="w-1/2 m-6 ">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}
        <TabsBody>
          <TabPanel value="editDetails">
            <form className="m-4" onSubmit={handleSubmit}>
              <div className="mb-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Vehicle Registration
                  </Typography>
                  <Input
                    size="lg"
                    name="registration"
                    value={vehicleData?.registration}
                    onChange={handleInputChangeWithValidation}
                    className="!border-t-blue-gray-200 focus:!border-t-gray-900"
                    labelProps={{ className: "before:content-none after:content-none" }}
                    
                  />
                  {errors.registration && (
                    <Typography color="red" className="mt-2">
                      {errors.registration}
                    </Typography>
                  )}
                </div>
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Vehicle Capacity
                  </Typography>
                  <Select
                        size="lg"
                        name="capacity"
                        onChange={(value) => handleSelectChange('capacity', value)}
                        required
                        options={[4, 9, 14, 22]}
                    >
                        <Option value={4}>4 seater</Option>
                        <Option value={7}>7 seater</Option>
                        <Option value={9}>9 Seater</Option>
                        <Option value={14}>14 Seaters</Option>
                        <Option value={21}>21 Seaters</Option>
                        <Option value={22}>22 Seaters</Option>
                        <Option value={29}>29 Seaters</Option>
                        <Option value={33}>33 Seaters</Option>
                    </Select>
                </div>
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Fleet Number
                  </Typography>
                  <Input
                    size="lg"
                    name="fleet_number"
                    value={vehicleData?.fleet_number}
                    onChange={handleInputChange}
                    className="!border-t-blue-gray-200 focus:!border-t-gray-900"
                    labelProps={{ className: "before:content-none after:content-none" }}
                    
                  />
                </div>              
                
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Ownership
                  </Typography>
                  <Select
                    size="lg"
                    name="ownership"
                    value={vehicleData?.ownership}
                    onChange={(value) => handleSelectChange('ownership', value)}
                    
                  >
                    <Option value="OWNED">Owned</Option>
                    <Option value="OUTSOURCED">Outsourced</Option>
                  </Select>
                </div>
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Fuel Type
                  </Typography>
                  <Select
                    size="lg"
                    name="fuel_type"
                    value={vehicleData?.fuel_type}
                    onChange={(value) => handleSelectChange('fuel_type', value)}
                    
                  >
                    <Option value="PETROL">Petrol</Option>
                    <Option value="DIESEL">Diesel</Option>
                    <Option value="ELECTRIC">Electric</Option>
                  </Select>
                </div>
                <div className="col-span-1">
                  <Typography variant="h6" color="blue-gray" className="mb-3">
                    Insurance Expiry
                  </Typography>
                  <Input
                    size="lg"
                    name="insurance_expiry"
                    type="date"
                    value={vehicleData?.insurance_expiry}
                    onChange={handleInputChange}
                    className="!border-t-blue-gray-200 focus:!border-t-gray-900"
                    labelProps={{ className: "before:content-none after:content-none" }}                    
                  />
                </div>
                <div className="col-span-1 p-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                      Default Driver
                  </label>
                  <select
                      name="driver_id"
                      value={vehicleData.driver_id || ""}
                      onChange={(e) => handleSelectChange('driver_id', e.target.value)}
                      className="block w-full pl-3 pr-10 py-2 text-base !border-t-blue-gray-200 focus:!border-t-gray-900 border-t-blue-gray-900"
                  >
                      <option value="">Select Driver</option>
                      {drivers?.length > 0 &&
                          [...drivers]
                              .sort((a, b) => a.username.localeCompare(b.username))
                              .map(driver => (
                                  <option key={driver.id} value={driver.id}>
                                      {driver.username}
                                  </option>
                              ))
                      }
                  </select>
              </div>

              <div className="col-span-1">
                <Button type="submit" size="lg" fullWidth >
                  {loading ? (
                    <Spinner color="white" size="sm" />
                  ) : (
                    'Update Vehicle'
                  )}
                </Button>
              </div>
              </div>
            </form>
          </TabPanel>
          <TabPanel value="activateDeactivate">
            <div className="m-4">
              <Typography variant="body1" color="blue-gray" className="mb-6">
              Vehicle currenty {isActivated ? 'Active' : 'Inactive'}. This means no operations can be done on behalf of the Vehicle.<br />Please make sure to review the Vehicle details before making any changes.
              </Typography>
              { loading ? (
                <Button>
                  <Spinner />
                </Button>
              ) : (
                <Button color={isActivated ? "red" : "green"} onClick={handleToggleActivation}>
                  {isActivated ? "Deactivate Vehicle" : "Activate Vehicle"}
                </Button>
              )}
            </div>
          </TabPanel>
        </TabsBody>
      </Tabs>
    </Card>
  );
}

export default VehicleManagement;

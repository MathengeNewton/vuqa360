import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchVehicleFunc } from "@/apis/maintenances";

const VehicleDetailsPageComponent = ({ id }) => {
  const [vehicleDetails, setVehicleDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const data = await fetchVehicleFunc(token, id);
        if (data) {
          setVehicleDetails(data);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch vehicle details.",
            type: 'error',
          });
        }
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: 'We are having trouble fetching vehicle details.',
          type: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Vehicle Information Card */}
        <Card className="shadow-sm">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Vehicle Information
            </Typography>
          </CardHeader>
          <CardBody className="space-y-4 p-6">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Fleet Number
                </Typography>
                <Typography variant="paragraph" className="font-semibold">
                  {vehicleDetails?.fleet_number || '-'}
                </Typography>
              </div>
              
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Ownership
                </Typography>
                <Typography variant="paragraph">
                  {vehicleDetails?.ownership || '-'}
                </Typography>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Driver Information Card */}
        <Card className="shadow-sm">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Driver Information
            </Typography>
          </CardHeader>
          <CardBody className="space-y-4 p-6">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Current Driver
                </Typography>
                <Typography variant="paragraph">
                  {vehicleDetails?.currentDriver || '-'}
                </Typography>
              </div>
              
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Default Driver
                </Typography>
                <Typography variant="paragraph">
                  {vehicleDetails?.default_driver?.username || '-'}
                </Typography>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Route Information Card */}
        <Card className="shadow-sm md:col-span-2">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Route Information
            </Typography>
          </CardHeader>
          <CardBody className="p-6">
            <Typography variant="paragraph">
              {`${vehicleDetails?.start_point || 'Not specified'} to ${vehicleDetails?.end_point || 'Not specified'}`}
            </Typography>
          </CardBody>
        </Card>

        {/* Mileage Information Card */}
        <Card className="shadow-sm md:col-span-2">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Mileage Information
            </Typography>
          </CardHeader>
          <CardBody className="grid md:grid-cols-2 gap-6 p-6">
            <div>
              <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                Current Mileage
              </Typography>
              <Typography variant="h4" className="font-bold">
                {vehicleDetails?.current_mileage?.toLocaleString() || '0'} km
              </Typography>
            </div>
            <div>
              <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                Next Service At
              </Typography>
              <Typography variant="h4" className="font-bold">
                {vehicleDetails?.service_mileage?.toLocaleString() || '0'} km
              </Typography>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default VehicleDetailsPageComponent;
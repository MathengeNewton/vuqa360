import React from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Avatar,
} from "@material-tailwind/react";

const DriverDetailsPageComponent = ({ driver }) => {    
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Driver Profile Card */}
        <Card className="shadow-sm">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Driver Profile
            </Typography>
          </CardHeader>
          <CardBody className="p-6">
            <div className="flex flex-col items-center mb-6">
              <Avatar
                src="/images/default-avatar.png" // Replace with actual driver image if available
                alt="Driver Avatar"
                size="xxl"
                className="mb-4 border-2 border-blue-500"
              />
              <Typography variant="h4" className="font-bold text-center">
                {driver?.username || '-'}
              </Typography>
            </div>

            <div className="space-y-4">
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Email Address
                </Typography>
                <Typography variant="paragraph">
                  {driver?.email || '-'}
                </Typography>
              </div>

              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Phone Number
                </Typography>
                <Typography variant="paragraph">
                  {driver?.mobileNumber || '-'}
                </Typography>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Driver Statistics Card */}
        <Card className="shadow-sm">
          <CardHeader 
            floated={false} 
            shadow={false} 
            className="bg-blue-500 p-4 rounded-t-lg"
          >
            <Typography variant="h5" color="white">
              Driver Statistics
            </Typography>
          </CardHeader>
          <CardBody className="p-6">
            <div className="space-y-6">
              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Mileage Covered
                </Typography>
                <Typography variant="h4" className="font-bold">
                  {driver?.distance_covered?.toLocaleString() || '0'} km
                </Typography>
              </div>

              <div>
                <Typography variant="small" color="blue-gray" className="font-medium mb-1">
                  Assigned Vehicle
                </Typography>
                <Typography variant="paragraph">
                  {driver?.default_vehicle || '-'}
                </Typography>
              </div>

              {/* Additional Stats (if available) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Typography variant="small" color="blue-gray" className="font-medium">
                    Total Trips
                  </Typography>
                  <Typography variant="h5" className="font-bold text-blue-600">
                    {driver?.total_trips || '0'}
                  </Typography>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                  <Typography variant="small" color="blue-gray" className="font-medium">
                    Rating
                  </Typography>
                  <Typography variant="h5" className="font-bold text-blue-600">
                    {driver?.rating || 'N/A'}
                  </Typography>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default DriverDetailsPageComponent;
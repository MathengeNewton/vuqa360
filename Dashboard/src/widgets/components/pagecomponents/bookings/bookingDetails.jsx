import React from 'react';
import { Card, CardBody, Typography } from "@material-tailwind/react";

export function BookingDetailsComponents({ bookingDetails }) {
    const formatDate = (dateString) => {
        const options = {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        };
        
        const date = new Date(dateString);
        if (isNaN(date)) return dateString;
        
        return date.toLocaleString('en-GB', options).replace(',', '');
      };
      
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="overflow-hidden">
                <CardBody className="p-6">
                    <Typography variant="small" className="font-medium text-blue-gray-600 mb-4">
                        Booking Information
                    </Typography>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Booking Date</Typography>
                            <Typography variant="small" className="font-medium">{formatDate(bookingDetails?.booking_date) || '-'}</Typography>
                        </div>
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Trip Date</Typography>
                            <Typography variant="small" className="font-medium">{formatDate(bookingDetails?.trip_date) || '-'}</Typography>
                        </div>
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Status</Typography>
                            <div className="flex items-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${bookingDetails?.booking_status === 'ACTIVE' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                <Typography variant="small" className="font-medium">{bookingDetails?.booking_status?.toLowerCase() || 'New'}</Typography>
                            </div>
                        </div>
                    </div>
                </CardBody>
            </Card>

            <Card className="overflow-hidden">
                <CardBody className="p-6">
                    <Typography variant="small" className="font-medium text-blue-gray-600 mb-4">
                        Route Information
                    </Typography>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Route</Typography>
                            <Typography variant="small" className="font-medium">{bookingDetails?.route?.start_point || '-'} → {bookingDetails?.route?.end_point || '-'}</Typography>
                        </div>
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Stage</Typography>
                            <Typography variant="small" className="font-medium">{bookingDetails?.stage?.name || '-'}</Typography>
                        </div>
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Distance</Typography>
                            <Typography variant="small" className="font-medium">{bookingDetails?.route_length || '0'} KM</Typography>
                        </div>
                    </div>
                </CardBody>
            </Card>

            <Card className="overflow-hidden md:col-span-2">
                <CardBody className="p-6">
                    <Typography variant="small" className="font-medium text-blue-gray-600 mb-4">
                        Cost Information
                    </Typography>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <Typography variant="small" className="text-gray-600">Trip Cost</Typography>
                            <Typography variant="small" className="font-medium text-blue-gray-800">KES {bookingDetails?.distance_traveled || '0'}</Typography>
                        </div>
                    </div>
                </CardBody>
            </Card>
        </div>
    );
}

export default BookingDetailsComponents;

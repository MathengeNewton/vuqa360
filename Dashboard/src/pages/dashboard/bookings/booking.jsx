import React, { useEffect, useState } from "react";
import { Card, CardBody, Typography, Spinner } from "@material-tailwind/react";
import BookingDetailsComponents from "@/widgets/components/pagecomponents/bookings/bookingDetails";
import ManageTrip from "@/widgets/components/pagecomponents/trips/tripManagement";

import GeneralAlert from '@/widgets/alerts/general';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CloudIcon,
  Cog8ToothIcon,
  ArrowLeftCircleIcon,
} from "@heroicons/react/24/solid";
import { fetchBookingDetails } from "@/apis/bookings";

export function BookingDetails() {
  const [bookingDetails, setBookingDetails] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [selectedNav, setSelectedNav] = useState('details');
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const fetchBookingData = await fetchBookingDetails(token, id);
            if (fetchBookingData) {
                setBookingDetails(fetchBookingData.data);
            } else {
                setAlert({
                    status: true,
                    message: "Unable to fetch booking Details..",
                    type: 'error',
                });
            }
        } catch (error) {
            setAlert({
            status: true,
            message: 'We are having trouble fetching booking Details. Try again Later.',
            type: 'error',
            });
        } finally {
            setLoading(false);
        }
    };

    fetchData();
}, [id]);

    const handleNavClick = (navItem) => {
        setSelectedNav(navItem);
    };

    let content;
    switch (selectedNav) {
        case 'details':
            content = <div>Details</div>;
            break;    
        default:
            content = null;
    }

    return (
        <div className="min-h-screen bg-gray-50/50 p-4">
            <div className="mb-8 flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-3 text-sm font-medium text-blue-gray-500 hover:text-blue-gray-700"
                >
                    <ArrowLeftCircleIcon className="h-5 w-5" />
                    Back to Bookings
                </button>
            </div>

            <div className="mb-6">
                <Card className="overflow-hidden">
                    <CardBody className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <Typography variant="h5" color="blue-gray" className="mb-1">
                                    Booking Details
                                </Typography>
                                <Typography variant="small" className="font-normal text-blue-gray-600">
                                    Booking ID: {bookingDetails?.booking_code || 'N/A'}
                                </Typography>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                    <div className={`h-3 w-3 rounded-full ${bookingDetails?.booking_status === 'ACTIVE' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                    <Typography variant="small" className="font-medium text-blue-gray-600">
                                        {bookingDetails?.booking_status?.toLowerCase() || 'pending'}
                                    </Typography>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div className="bg-blue-gray-50/50 rounded-lg p-4">
                                <Typography variant="small" className="font-medium text-blue-gray-600 mb-2">
                                    Passenger Information
                                </Typography>
                                <Typography variant="h6" color="blue-gray" className="mb-1">
                                    {bookingDetails?.username || 'N/A'}
                                </Typography>
                                <Typography variant="small" className="font-normal text-blue-gray-600">
                                    {bookingDetails?.email || 'N/A'}
                                </Typography>
                                <Typography variant="small" className="font-normal text-blue-gray-600">
                                    {bookingDetails?.mobileNumber || 'N/A'}
                                </Typography>
                            </div>

                            <div className="bg-blue-gray-50/50 rounded-lg p-4">
                                <Typography variant="small" className="font-medium text-blue-gray-600 mb-2">
                                    Route Information
                                </Typography>
                                <Typography variant="h6" color="blue-gray" className="mb-1">
                                    {bookingDetails?.route?.start_point || 'N/A'} → {bookingDetails?.route?.end_point || 'N/A'}
                                </Typography>
                                <Typography variant="small" className="font-normal text-blue-gray-600">
                                    Stage: {bookingDetails?.stage?.name || 'N/A'}
                                </Typography>
                            </div>

                            {/* <div className="bg-blue-gray-50/50 rounded-lg p-4">
                                <Typography variant="small" className="font-medium text-blue-gray-600 mb-2">
                                    Trip Details
                                </Typography>
                                <Typography variant="h6" color="blue-gray" className="mb-1">
                                    {bookingDetails?.route_length || '0'} KM
                                </Typography>
                                <Typography variant="small" className="font-normal text-blue-gray-600">
                                    Cost: KES {bookingDetails?.distance_traveled || '0'}
                                </Typography>
                            </div> */}
                        </div>
                    </CardBody>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <Card>
                    <CardBody className="p-6">
                    {loading ? (
                        <div className="flex justify-center items-center p-8">
                            <Spinner className="h-8 w-8" />
                        </div>
                    ) : alert.status ? (
                        <div className="w-1/2 mx-auto m-3">
                            <GeneralAlert props={{ ...alert, setAlert }} />
                        </div>
                    ) : (
                        <div className="p-4">
                            <BookingDetailsComponents bookingDetails={bookingDetails} />
                        </div>
                    )}
                    </CardBody>
                </Card>
            </div>
        </div>
    );
}

export default BookingDetails;

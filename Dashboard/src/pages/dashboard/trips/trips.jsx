import React, { useState, useEffect } from "react";
import {
    Card,
    CardHeader,
    CardBody,
    Typography,
    Spinner
} from "@material-tailwind/react";
import GeneralAlert from '@/widgets/alerts/general';
import TripFilters from "@/widgets/components/pagecomponents/trips/TripFilters";
import TripStatistics from "@/widgets/components/pagecomponents/trips/TripStatistics";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL;

export function Trips() {
    const [alert, setAlert] = useState({ status: false, message: '', type: '' });
    const [loading, setLoading] = useState(false);
    const [tripsData, setTripsData] = useState({
        trips: [],
        statistics: {
            totalTrips: 0,
            totalCost: 0,
            reservations: {
                total: 0,
                new: 0,
                reserved: 0,
                onboard: 0,
                completed: 0,
                noShow: 0,
                noCode: 0
            }
        }
    });

    const headers = [
        "TRIP DATE",
        "SESSION",
        "ROUTE CODE",
        "ROUTE TYPE",
        "CLIENT",
        "STATUS",
        "BOOKINGS",
        "DISPATCH COUNT",
        "ACTIONS"
    ];

    const columns = [
        "tripDate",
        "session",
        "routeCode",
        "routeType",
        "client.name",
        "status",
        "bookingsCount",
        "dispatchCount",
        "actions"
    ];

    const fetchTripsData = async (filters = {}) => {
        setLoading(true);
        setAlert({ status: false, message: '', type: '' });
        try {
            const token = localStorage.getItem('token');
            
            // Clean up filters
            const cleanFilters = {};
            Object.entries(filters).forEach(([key, value]) => {
                if (value && value !== '') {
                    cleanFilters[key] = value;
                }
            });
            
            // Convert filters to query string
            const queryString = new URLSearchParams(cleanFilters).toString();
            
            const response = await axios.get(`${API_URL}/dash/trips?${queryString}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            
            if (response.status === 200) {
                setTripsData({
                    trips: response.data.trips || [],
                    statistics: {
                        totalTrips: response.data.totalTrips || 0,
                        totalCost: response.data.totalCost || 0,
                        reservations: {
                            total: response.data.totalReservations || 0,
                            new: response.data.newReservations || 0,
                            reserved: response.data.reservedCount || 0,
                            onboard: response.data.onboardCount || 0,
                            completed: response.data.completedCount || 0,
                            noShow: response.data.noShowCount || 0,
                            noCode: response.data.noCodeCount || 0
                        }
                    }
                });
            } else {
                setAlert({
                    status: true,
                    message: 'Error fetching trips data',
                    type: 'error'
                });
            }
        } catch (error) {
            console.error('Error fetching trips:', error);
            setAlert({
                status: true,
                message: 'Error fetching trips data',
                type: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTripsData({});
    }, []);

    const handleApplyFilters = (filters) => {
        fetchTripsData(filters);
    };

    return (
        <div className="mt-12 mb-8 flex flex-col gap-12">
            <Card>
                <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
                    <Typography variant="h6" color="white">
                        Trips
                    </Typography>
                </CardHeader>
                <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
                    {alert.status ? (
                        <div className="w-1/2 mx-auto">
                            <GeneralAlert props={{ ...alert, setAlert }} />
                        </div>
                    ) : null}

                    <div className="mb-4 px-4">
                        <div className="bg-[#212121] rounded-lg overflow-visible relative z-50">
                            <TripFilters onApplyFilters={handleApplyFilters} />
                        </div>
                    </div>

                    <div className="mb-4 px-4">
                        <TripStatistics statistics={tripsData.statistics} />
                    </div>

                    <div className="px-4">
                        {loading ? (
                            <div className="flex justify-center items-center h-32">
                                <Spinner />
                            </div>
                        ) : (
                            <ReusableTableComponent
                                headers={headers}
                                columns={columns}
                                data={tripsData.trips}
                                sortableColumns={[0, 1, 2, 3, 4, 5, 6]}
                                titleColumnIndex={0}
                                searchEnabled={true}
                                titleClickable={true}
                                titleClickableUrl="/dashboard/trips/:id"
                                settingsColumn={false}
                                hideCreateButton={true}
                            />
                        )}
                    </div>
                </CardBody>
            </Card>
        </div>
    );
}

export default Trips;

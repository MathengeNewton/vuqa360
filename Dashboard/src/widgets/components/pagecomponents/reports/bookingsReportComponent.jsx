import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardBody, Typography, Spinner } from "@material-tailwind/react";
import BookingsReportPageComponent from "@/widgets/components/pagecomponents/bookings/bookingsReportPageComponent";
import { fetchRouteBookingsReportsData } from "@/apis/reports";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from '@/widgets/alerts/general';
import { RouteBookingBreakdown } from "@/widgets/components/pagecomponents/bookings/RouteBookingBreakdown";
import CapAdminBookingFilters from "@/widgets/components/pagecomponents/bookings/capAdminBookingFilters";
import BookingFilters from "@/widgets/components/pagecomponents/bookings/BookingFilters";
const userData = JSON.parse(localStorage.getItem("userDetails"))


export function BookingsReportComponent() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [dataBreakdown, setDataBreakdown] = useState([]);
  const [routeBreakdown, setRouteBreakdown] = useState([]);

  const fetchData = async (filters = {}) => {
    try {
      setAlert({ status: false, message: '', type: '' });
      setLoading(true);
      const token = localStorage.getItem('token');
      const bookings = await fetchRouteBookingsReportsData(token, filters);
      if (bookings?.success) {
          setBookings(bookings?.data || []);          
          setDataBreakdown(bookings?.dataBreakdown || []);
          // Make sure we're getting the routeBreakdown from the correct response property
          setRouteBreakdown(bookings?.routeBreakdown || []);
      } else {
        setAlert({
          status: true,
          message: "Unable to fetch booking.",
          type: 'error',
        });
      }
    } catch (error) {
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: 'We are having trouble fetching booking.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData({
      clientId: userData.agencyId
    });
  }, []);



  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          {alert.status ? (
            <div className="w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}

          <div className="mb-4 px-4">
            <div className="bg-[#212121] rounded-lg overflow-visible relative z-50">
              { userData.roles === "CAPADMIN" ?   <CapAdminBookingFilters userData={userData} onApplyFilters={fetchData} /> : <BookingFilters onApplyFilters={fetchData} /> }
            </div>
          </div>

      
          {/* Route Booking Breakdown */}
          <div className="mb-4 px-4">
            <RouteBookingBreakdown routeBreakdown={routeBreakdown} />
          </div>

          {/* Content Panels */}
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <Spinner />
            </div>
          ) : (
            <div className="px-4">
              <BookingsReportPageComponent
                bookings={bookings || []}
                applyFilters={fetchData}
                dataBreakdown={dataBreakdown || []}
              />
            </div>
          )}

        </CardBody>
      </Card>
    </div>
  );
}

export default BookingsReportComponent;
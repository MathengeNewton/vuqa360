import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardBody, Typography, Spinner } from "@material-tailwind/react";
import BookingsTableComponent from "@/widgets/components/pagecomponents/bookings/index";
import { fetchBookings } from "@/apis/bookings";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from '@/widgets/alerts/general';
import BookingFilters from "@/widgets/components/pagecomponents/bookings/BookingFilters";
import { ProcessedBookingBreakdown } from "@/widgets/components/pagecomponents/bookings/ProcessedBookingBreakdown";

export function BookingsPage() {
  const [otherBookings, setOtherBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [otherDataBreakdown, setOtherDataBreakdown] = useState([]);

  const fetchOtherBookings = async (filters = {}) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const bookings = await fetchBookings(token, filters);  
      if (bookings) {
        setOtherBookings(bookings?.data);
        setOtherDataBreakdown(bookings?.routeBreakdown);
      }
    } catch (error) {
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: 'We are having trouble fetching bookings.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOtherBookings({});
  }, []);

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Bookings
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
              <BookingFilters onApplyFilters={fetchOtherBookings} />
            </div>
          </div>

          <div className="mb-4 px-4">
            <ProcessedBookingBreakdown routeBreakdown={otherDataBreakdown} />
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-32">
              <Spinner />
            </div>
          ) : (
            <div className="px-4">
              <BookingsTableComponent
                bookings={otherBookings || []}
                applyFilters={fetchOtherBookings}
                dataBreakdown={otherDataBreakdown || []}
              />
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default BookingsPage;
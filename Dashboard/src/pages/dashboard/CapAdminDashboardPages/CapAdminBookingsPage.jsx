import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import ClientBookingsComponent from "@/widgets/components/pagecomponents/clients/ClientBookings";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchOrgBookings } from "@/apis/clients";

export function CapAdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const userData = JSON.parse(localStorage.getItem("userDetails"));

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const bookings = await fetchOrgBookings(token, userData.agencyId);
        if (bookings) {
          setBookings(bookings.bookings);
          setLoading(false);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch bookings at this time. Try again.",
            type: "error",
          });
          setLoading(false);
        }
      } catch (error) {
        console.log(error);
        setLoading(false);
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching bookings data. Try again.",
          type: "error",
        });
      }
    };

    fetchData();
  }, []);

  return (
    <div className="mt-4">
      {alert.status ? (
        <div className="w-1/2 mx-auto">
          <GeneralAlert props={{ ...alert, setAlert }} />
        </div>
      ) : null}
      {/* Indicator for today's bookings */}

      <Card className="mt-4">
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Bookings
          </Typography>
        </CardHeader>
        <div className="mb-4">
          <div className="bg-gray-200 border-l-4 border-gray-500 text-gray-700 p-3 rounded">
            <Typography variant="small" color="gray" className="font-semibold">
              Note: Current day bookings only.
            </Typography>
          </div>
        </div>
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
            </div>
          ) : (
            <ClientBookingsComponent clients={bookings || []} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default CapAdminBookingsPage;

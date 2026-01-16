import React, { useState, useEffect } from "react";
import { Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchTripBookings } from "@/apis/trips";
const TripBookings = ({ id }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const bookings = await fetchTripBookings(token, id);
        if (bookings) {
          setBookings(bookings.bookings || []);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch bookings.",
            type: "error",
          });
        }
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching bookings.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const headers = [
    "Name",
    "Trip Code",
    "Pick Up",
    "Drop off",
    "Distance",
    "Travel Date",
    "Session",
    "Status",
    "Cost",
  ];
  const columns = [
    "passengerName",
    "trip_code",
    "routeStartPoint",
    "stage",
    "distance_travelled",
    "trip_date",
    "trip_leg",
    "status",
    "cost",
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="h-8 w-8 text-blue-500" />
      </div>
    );
  }

  return (
    <>
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        title="Trip_Bookings"
        data={bookings || []}
        sortableColumns={[0, 1, 2]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={true}
        titleClickableUrl="/dashboard/bookings/:id"
        settingsColumn={false}
        hideCreateButton={true}
      />
    </>
  );
};

export default TripBookings;

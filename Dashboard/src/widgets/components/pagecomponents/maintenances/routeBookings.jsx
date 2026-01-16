import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Typography, Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchRouteBookings } from "@/apis/maintenances"
const routeBookingsComponent = ({ id }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const data = await fetchRouteBookings(token, id);
        if (data) {
          setBookings(data || []);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch bookings.",
            type: 'error',
          });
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

    fetchData();
  }, [id]);

  const headers = [ "Passenger","Status", "Category", "Completion Status", "Date"];
  const columns = [ "username","status", "trip_category", "completion_Status", "created_at"];


  if (loading) {
    return <Spinner />;
  }

  return (
    <>      
      { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={ bookings || []}
        sortableColumns={[0, 1, 2, ]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={false}
        settingsColumn={false}
        createEntityLink={`/dashboard/routes/${id}`}
        hideCreateButton = {true}
      />
    </>
  );
};

export default routeBookingsComponent;

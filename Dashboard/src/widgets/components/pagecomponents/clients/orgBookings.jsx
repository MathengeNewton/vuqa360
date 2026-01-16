import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Typography,
  Spinner,
  Card,
  CardHeader,
  CardBody,
} from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchOrgBookings } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";

const OrgBookings = ({ id }) => {
  const [bookings, setBookings] = useState([]);
  const [bookingStats, setBookingsStats] = useState([]);
  const [filterTerms, setFilterTerms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const bookings = await fetchOrgBookings(token, id);

        if (bookings) {
          setBookings(bookings.bookings);
          setBookingsStats([
            { label: "Total", value: bookings.bookings.length || 0 },
            { label: "New", value: bookings?.statistics?.new || 0 },
            { label: "Active", value: bookings?.statistics?.active || 0 },
            { label: "Completed", value: bookings?.statistics?.completed || 0 },
            { label: "Cancelled", value: bookings?.statistics?.cancelled || 0 },
          ]);

          const agencies = [
            ...new Set(bookings.bookings.map((b) => b.agency)),
          ].filter(Boolean);

          setFilterTerms(agencies);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch bookings.",
            type: "error",
          });
        }
      } catch (error) {
        sendSentryAlert(error);
        console.error(error);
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
  }, [id]);

  const headers = [
    "Id",
    "Status",
    "Booking Date",
    "Trip Date",
    "Passenger",
    "Agency",
    "Session",
    "Distance",
    "Route",
    "Stage",
    "Dispatch",
    "Vehicle",
  ];

  const columns = [
    "booking_id",
    "status",
    "bookingDate",
    "tripDate",
    "passengerName",
    "agency",
    "leg",
    "",
    "routeCode",
    "currentStage",
    "dispatchCode",
    "vehicle",
  ];

  // Booking statistics cards
  const renderStatsCards = () => (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
      {bookingStats.map((stat, index) => (
        <div
          key={index}
          className="bg-white p-4 rounded-lg shadow-sm border text-center px-2"
        >
          <Typography
            variant="h6"
            color="blue-gray"
            className="text-sm font-medium mb-1"
          >
            {stat.label}
          </Typography>
          <Typography variant="h4" color="blue" className="font-bold">
            {stat.value}
          </Typography>
        </div>
      ))}
    </div>
  );

  // Loading screen — perfectly centered
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center  px-4">
      <Spinner className="h-8 w-8  text-blue-500 mb-4" />
      <Typography className="text-gray-600 text-sm sm:text-base">
        Loading bookings...
      </Typography>
    </div>
  );

  const renderAlert = () => (
    <div className="w-full max-w-5xl mx-auto mb-6 px-4">
      <GeneralAlert props={{ ...alert, setAlert }} />
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        {renderLoading()}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
      {/* Alert */}
      {alert.status && renderAlert()}

      {/* Main Card */}
      <Card className="overflow-hidden">
        <CardHeader shadow={false} floated={false} className="pb-4 px-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <Typography variant="h4" color="blue-gray" className="font-bold">
              Bookings
            </Typography>

            {/* Create Booking Button */}
            <a
              href="/dashboard/bookings/create"
              className="mb-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Booking
            </a>
          </div>

          {/* Statistics Cards */}
          {bookingStats.length > 0 && renderStatsCards()}
        </CardHeader>

        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <ReusableTableComponent
              headers={headers}
              columns={columns}
              statistics={bookingStats}
              data={bookings || []}
              sortableColumns={[0, 1, 2]}
              titleColumnIndex={0}
              searchEnabled={true}
              titleClickable={false}
              filterEnabled={true}
              filterLabel="Agency"
              title="agency_bookings"
              filterOptions={filterTerms}
              settingsColumn={false}
              hideCreateButton={true}
              responsive={true}
              mobileBreakpoint="sm"
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

OrgBookings.propTypes = {
  id: PropTypes.string.isRequired,
};

OrgBookings.defaultProps = {
  id: "",
};

export default OrgBookings;

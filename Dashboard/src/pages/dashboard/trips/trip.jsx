import React, { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Typography,
  Spinner,
  Button,
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
  Chip,
} from "@material-tailwind/react";
import TripRoute from "@/widgets/components/pagecomponents/trips/tripRoute";
import TripBookings from "@/widgets/components/pagecomponents/trips/tripBookings";
import TripDispatch from "@/widgets/components/pagecomponents/trips/tripDispatch";
import ManageTrip from "@/widgets/components/pagecomponents/trips/tripManagement";
import { fetchTripDetails } from "@/apis/trips";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import { useParams, useNavigate } from "react-router-dom";
import {
  CloudIcon,
  MapPinIcon,
  Cog8ToothIcon,
  ArrowLeftCircleIcon,
  PaperAirplaneIcon,
  CalendarDaysIcon,
  TruckIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  MapIcon,
} from "@heroicons/react/24/solid";

export function TripDetails() {
  const [tripObject, setTripObject] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [activeTab, setActiveTab] = useState("bookings");
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const trip_ = await fetchTripDetails(token, id);
        if (trip_) {
          console.log("trip_", trip_);
          setTripObject(trip_);
          setLoading(false);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch trip details at this time.",
            type: "error",
          });
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching trip details. Try again.",
          type: "error",
        });
      }
    };

    fetchData();
  }, [id]);

  const getSessionLabel = (leg) => {
    switch (leg) {
      case "INBOUND":
        return "Morning";
      case "OUTBOUND":
        return "Evening";
      case "SINGLE":
        return "Security";
      default:
        return leg;
    }
  };

  const data = [
    {
      label: "Bookings",
      value: "bookings",
      icon: CloudIcon,
      content: <TripBookings id={id} />,
    },
    {
      label: "Route",
      value: "route",
      icon: MapPinIcon,
      content: <TripRoute trip={tripObject} />,
    },
    {
      label: "Dispatch",
      value: "dispatch",
      icon: PaperAirplaneIcon,
      content: <TripDispatch id={id} />,
    },
    {
      label: "Management",
      value: "management",
      icon: Cog8ToothIcon,
      content: <ManageTrip trip={tripObject} id={id} />,
    },
  ];

  return (
    <div className="px-2 py-4 sm:px-4 md:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-0">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="text"
            color="gray"
            className="flex items-center gap-2 p-0 text-sm sm:text-base"
            onClick={() => navigate("/dashboard/trips")}
          >
            <ArrowLeftCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            Back to Trips
          </Button>
          <Typography
            variant="h4"
            color="blue-gray"
            className="font-bold text-sm sm:text-base md:text-lg lg:text-xl truncate"
          >
            Trip Details: {tripObject?.trip_code || "Loading..."}
          </Typography>
        </div>
        <Button
          color="blue"
          className="flex items-center gap-2 shadow-md w-full sm:w-auto px-4 py-2 text-sm"
          onClick={() => navigate(`/dashboard/trips/${id}/process`)}
        >
          <Cog8ToothIcon className="h-4 w-4 sm:h-5 sm:w-5" />
          Process Bookings
        </Button>
      </div>

      {alert.status && (
        <div className="w-full sm:w-3/4 md:w-1/2 mx-auto mb-4 sm:mb-6">
          <GeneralAlert props={{ ...alert, setAlert }} />
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-48 sm:h-64">
          <Spinner className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <MapIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0" />
                  <Typography
                    variant="h6"
                    color="blue-gray"
                    className="font-semibold text-sm sm:text-base"
                  >
                    General Information
                  </Typography>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Trip Code:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {tripObject?.trip_code}
                    </Typography>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Route:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {tripObject?.route?.route_code} (
                      {tripObject?.route?.estimate_length} km)
                    </Typography>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Session:
                    </Typography>
                    <Chip
                      variant="ghost"
                      color="blue"
                      size="sm"
                      className="text-xs sm:text-sm"
                      value={getSessionLabel(tripObject?.trip_leg)}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Date:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {new Date(tripObject?.trip_date).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </Typography>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <UserGroupIcon className="h-5 w-5 sm:h-6 sm:w-6 text-green-500 flex-shrink-0" />
                  <Typography
                    variant="h6"
                    color="blue-gray"
                    className="font-semibold text-sm sm:text-base"
                  >
                    Additional Details
                  </Typography>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Capacity:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {tripObject?.capacity}
                    </Typography>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Account:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {tripObject?.route?.client?.name}
                    </Typography>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Status:
                    </Typography>
                    <Chip
                      variant="ghost"
                      color={
                        tripObject?.trip_status === "ACTIVE" ? "green" : "amber"
                      }
                      size="sm"
                      className="text-xs sm:text-sm"
                      value={tripObject?.trip_status}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Route Length:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      {tripObject?.route?.estimate_length} km
                    </Typography>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                    <Typography
                      variant="small"
                      className="text-gray-600 text-xs sm:text-sm"
                    >
                      Trip Cost:
                    </Typography>
                    <Typography
                      variant="paragraph"
                      className="font-medium text-xs sm:text-sm"
                    >
                      Ksh {tripObject?.totalTripCost}
                    </Typography>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 md:col-span-2 lg:col-span-1">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <TruckIcon className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500 flex-shrink-0" />
                  <Typography
                    variant="h6"
                    color="blue-gray"
                    className="font-semibold text-sm sm:text-base"
                  >
                    Dispatch Details
                  </Typography>
                </div>
                <div className="max-h-40 sm:max-h-48 overflow-y-auto space-y-3 sm:space-y-4 pr-1 sm:pr-2">
                  {tripObject?.dispatch?.length ? (
                    tripObject.dispatch.map((dispatch, index) => (
                      <div
                        key={index}
                        className="bg-gray-100 p-2 sm:p-3 rounded-md"
                      >
                        <Typography
                          variant="small"
                          className="font-bold mb-1 text-xs sm:text-sm"
                        >
                          {index + 1}. {dispatch.dispatch_code}
                        </Typography>
                        <Typography
                          variant="small"
                          className="text-gray-700 text-xs sm:text-sm"
                        >
                          Vehicle: {dispatch.vehicle?.registration} (
                          {dispatch.vehicle?.capacity} Seater)
                        </Typography>
                      </div>
                    ))
                  ) : (
                    <Typography
                      variant="paragraph"
                      className="text-gray-500 italic text-xs sm:text-sm"
                    >
                      No dispatch details available yet.
                    </Typography>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          <Card className="shadow-xl">
            <CardBody className="p-0">
              <Tabs value={activeTab} className="overflow-visible">
                <TabsHeader className="rounded-none border-b border-gray-200 bg-transparent p-0">
                  {data.map(({ label, value, icon }) => (
                    <Tab
                      key={value}
                      value={value}
                      onClick={() => setActiveTab(value)}
                      className={`flex items-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-4 md:px-6 transition-colors text-xs sm:text-sm ${
                        activeTab === value
                          ? "border-b-2 border-blue-500 text-blue-500"
                          : "text-gray-600"
                      }`}
                    >
                      {React.createElement(icon, {
                        className: "h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0",
                      })}
                      <span className="hidden sm:inline">{label}</span>
                      <span className="sm:hidden">{label.charAt(0)}</span>
                    </Tab>
                  ))}
                </TabsHeader>
                <TabsBody>
                  {data.map(({ value, content }) => (
                    <TabPanel key={value} value={value} className="p-4 sm:p-6">
                      {content}
                    </TabPanel>
                  ))}
                </TabsBody>
              </Tabs>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}

export default TripDetails;

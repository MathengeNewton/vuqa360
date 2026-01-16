import React, { useEffect, useState, useMemo } from "react";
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
import MaintainDispatchComponent from "@/widgets/components/pagecomponents/trips/MaintainDispatchComponent";
import BookingsDetailsComponent from "@/widgets/components/pagecomponents/trips/BookingsDetailsComponent";
import LiveTrackDispatch from "@/widgets/components/pagecomponents/trips/liveTrackDispatchComponent";
import ReUsableMapComponent from "@/widgets/components/pagecomponents/trips/ReusableMapComponent";
import { fetchDispatch, resendNotifications } from "@/apis/trips";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPinIcon,
  ArrowLeftCircleIcon,
  BookmarkIcon,
  CogIcon,
  TruckIcon,
} from "@heroicons/react/24/solid";
import {
  CheckBadgeIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

export function DispatchDetails() {
  const [dispatch, setDispatch] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [activeTab, setActiveTab] = useState("bookings");
  const { id } = useParams();
  const navigate = useNavigate();
  const [notificationLoading, setNotificationLoading] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case "NEW":
        return "blue";
      case "DECLINED":
      case "CANCELLED":
        return "red";
      case "DISPATCHED":
        return "amber";
      case "LAYOVER":
        return "orange";
      case "COMPLETED":
        return "purple";
      case "ACTIVE":
        return "green";
      default:
        return "blue";
    }
  };

  const handleResendNotifications = async () => {
    try {
      setNotificationLoading(true);
      const token = localStorage.getItem("token");
      const request = await resendNotifications(token, id);
      if (request) {
        setAlert({
          status: true,
          message: "Notifications have been resent successfully.",
          type: "success",
        });
      } else {
        setAlert({
          status: true,
          message: "Failed to resend notifications.",
          type: "error",
        });
      }
    } catch (err) {
      setAlert({
        status: true,
        message: err.message,
        type: "error",
      });
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const dispatchData = await fetchDispatch(token, id);
        if (dispatchData) {
          setDispatch(dispatchData);
          console.log("dispatch,,,,,,,,,,", dispatchData);
          setLoading(false);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch dispatch at this time.",
            type: "error",
          });
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching dispatch. Try again.",
          type: "error",
        });
      }
    };

    fetchData();
  }, [id]);

  const data = useMemo(() => {
    const baseData = [
      {
        label: "Bookings",
        value: "bookings",
        icon: BookmarkIcon,
        content: <BookingsDetailsComponent dispatch={dispatch} />,
      },
      {
        label: "Live",
        value: "live",
        icon: MapPinIcon,
        content:
          dispatch.status === "ACTIVE" ? (
            <LiveTrackDispatch dispatch={dispatch} />
          ) : (
            <ReUsableMapComponent
              origin={dispatch.route?.origin}
              destination={dispatch.route?.destination}
              route_code={dispatch.route?.code}
              status={dispatch.status}
            />
          ),
      },
    ];

    if (dispatch?.status !== "ACTIVE") {
      baseData.push({
        label: "Management",
        value: "management",
        icon: CogIcon,
        content: <MaintainDispatchComponent dispatch={dispatch} />,
      });
    }

    return baseData;
  }, [dispatch]);

  const getTabClasses = (value) => {
    if (activeTab !== value) {
      return "text-gray-600 hover:text-blue-500 transition-colors";
    }
    if (value === "live") {
      const col = getStatusColor(dispatch?.status);
      return `border-b-2 border-${col}-500 text-${col}-500`;
    }
    return "border-b-2 border-blue-500 text-blue-500";
  };

  return (
    <div className="px-2 py-4 sm:px-4 md:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-0">
        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            variant="text"
            color="gray"
            className="flex items-center gap-2 p-0 text-sm sm:text-base"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftCircleIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            Back
          </Button>
          <Typography
            variant="h4"
            color="blue-gray"
            className="font-bold text-sm sm:text-base md:text-lg lg:text-xl truncate"
          >
            Dispatch Details:{" "}
            {dispatch?.dispatch_code ||
              dispatch?.vehicle?.registration ||
              "Loading..."}
          </Typography>
        </div>
        <Button
          color="blue"
          onClick={handleResendNotifications}
          loading={notificationLoading}
          disabled={notificationLoading}
          className="flex items-center gap-2 shadow-md w-full sm:w-auto px-4 py-2 text-sm"
        >
          {notificationLoading ? "Sending..." : "Resend Notifications"}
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
          <div className="grid grid-cols-1 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardBody className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <TruckIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0" />
                  <Typography
                    variant="h6"
                    color="blue-gray"
                    className="font-semibold text-sm sm:text-base"
                  >
                    Dispatch Information
                  </Typography>
                </div>
                <div className="space-y-2 sm:space-y-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <MapPinIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Typography
                        variant="small"
                        className="text-gray-600 font-medium block mb-1 text-xs sm:text-sm"
                      >
                        Route
                      </Typography>
                      <Typography
                        variant="paragraph"
                        className="font-semibold truncate text-xs sm:text-sm"
                      >
                        {dispatch?.route?.name}
                      </Typography>
                    </div>
                  </div>
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <TruckIcon className="h-5 w-5 sm:h-6 sm:w-6 text-green-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Typography
                        variant="small"
                        className="text-gray-600 font-medium block mb-1 text-xs sm:text-sm"
                      >
                        Vehicle
                      </Typography>
                      <Typography
                        variant="paragraph"
                        className="font-semibold truncate text-xs sm:text-sm"
                      >
                        {dispatch?.vehicle?.fleet_number} -{" "}
                        {dispatch?.vehicle?.registration}
                      </Typography>
                    </div>
                  </div>
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <CheckBadgeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-green-800 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Typography
                        variant="small"
                        className="text-gray-600 font-medium block mb-1 text-xs sm:text-sm"
                      >
                        Confirmation Status
                      </Typography>
                      <Chip
                        variant="ghost"
                        color={dispatch?.is_confirmed ? "green" : "red"}
                        size="sm"
                        value={dispatch?.is_confirmed ? "Active" : "Not Active"}
                        className="w-full justify-start text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-100 flex items-center gap-2 sm:gap-3">
                    <CheckCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-800 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Typography
                        variant="small"
                        className="text-gray-600 font-medium block mb-1 text-xs sm:text-sm"
                      >
                        Activity Status
                      </Typography>
                      <Chip
                        variant="ghost"
                        color={getStatusColor(dispatch?.status)}
                        size="sm"
                        value={dispatch?.status}
                        className="w-full justify-start text-xs sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>

          <Card className="shadow-xl">
            <CardBody className="p-0">
              <Tabs value={activeTab} className="overflow-visible">
                <TabsHeader className="rounded-none border-b border-gray-200 bg-transparent p-0">
                  {data.map(({ label, value, icon: Icon }) => (
                    <Tab
                      key={value}
                      value={value}
                      onClick={() => setActiveTab(value)}
                      className={`flex items-center gap-1 sm:gap-2 py-2 sm:py-3 px-2 sm:px-4 md:px-6 transition-colors text-xs sm:text-sm ${getTabClasses(
                        value
                      )}`}
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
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

export default DispatchDetails;

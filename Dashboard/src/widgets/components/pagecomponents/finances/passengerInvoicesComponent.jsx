import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Typography,
  Button,
  Input,
  Spinner
} from "@material-tailwind/react";
import {
  UserCircleIcon,
  CloudArrowDownIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from "@heroicons/react/24/solid";
import { fetchPassengerPaymentData } from "@/apis/finances";
import GeneralAlert from "@/widgets/alerts/general";

function BillingCard(props) {
  return (
    <Card shadow={false} className="rounded-lg border border-gray-300 p-4">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="border border-gray-200 p-2.5 rounded-lg">
            <UserCircleIcon className="h-6 w-6 text-gray-900" />
          </div>
          <div>
            <Typography
              variant="small"
              color="blue-gray"
              className="mb-1 font-bold"
            >
              User: {props?.user?.username}
            </Typography>
            <Typography className="!text-gray-600 text-xs font-normal">
              Agency: {props?.user?.agency?.name}
            </Typography>
            <Typography className="!text-gray-600 text-xs font-normal">
              Trip Type: {props?.trip_type}
            </Typography>
          </div>
        </div>
        <div>
            <div className="flex gap-1">
              <Typography className="text-xs !font-medium !text-gray-600">
                Distance Traveled: {props?.distance_traveled} Kms
              </Typography>
            </div>
            <div className="flex gap-1">
              <Typography className="text-xs !font-medium !text-gray-600">
                Trip Cost: Ksh {props?.trip_cost}
              </Typography>
            </div>
            <div className="flex gap-1">
              <Typography className="text-xs !font-medium !text-gray-600">
                  Booking Status: {props?.tripBookings[0].status}
              </Typography>
            </div>
        </div>
        <div className="flex items-center justify-between">
          <Button
            size="sm"
            variant="text"
            color="red"
            className="flex items-center gap-2"
          >
            <CloudArrowDownIcon className="h-4 w-4 text-red-500" />
            <Typography className="!font-semibold text-xs text-red-500 md:block hidden">
              Download
            </Typography>
          </Button>
        </div>
      </div>
      <div>
          <div className="flex gap-1">
            <div className="mb-1 text-xs !font-medium !text-gray-600">
              Route : <sm>From:</sm><u>{props?.route?.start_point} </u> <sm>To:</sm> <u>{props?.route?.end_point}</u>
            </div>                    
          </div>
          <div className="flex gap-1">
            <Typography className="mb-1 text-xs !font-medium !text-gray-600">
              Stage : {props?.stage?.name}
            </Typography> 
          </div> 
      </div>
    </Card>
  );
}

function PassengerInvoicesComponent() {
  const [activePage, setActivePage] = useState(1);
  const [billingData, setBillingData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  const itemsPerPage = 2;

  const totalPages = Math.ceil(billingData?.length / itemsPerPage);

  const handleNext = () => {
    if (activePage < totalPages) {
      setActivePage(activePage + 1);
    }
  };

  const handlePrev = () => {
    if (activePage > 1) {
      setActivePage(activePage - 1);
    }
  };

  const filteredData =
    billingData?.length &&
    billingData?.filter((item) => {
      const lowerQuery = searchQuery.toLowerCase();
      return (
        item.completion_Status.toLowerCase().includes(lowerQuery) ||
        item.distance_traveled.toLowerCase().includes(lowerQuery) ||
        item.user.name.toLowerCase().includes(lowerQuery)
      );
    });

    // const sliceData =  filteredData?.slice(
    //   (activePage - 1) * itemsPerPage,
    //   activePage * itemsPerPage
    // );

    console.log("sliceData:", filteredData)

  const currentData =
    filteredData &&
    filteredData.length &&
    filteredData.slice(
      (activePage - 1) * itemsPerPage,
      activePage * itemsPerPage
    );

  // Debouncing search input
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(searchQuery);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Fetching data and setting billing information
  useEffect(() => {
    const getPassengerPaymentDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        const data = await fetchPassengerPaymentData(token);
        if (!data) {
          setAlert({ status: true, message: "No data available", type: "error" });
        }
        setBillingData(data.bookingsData);
      } catch (error) {
        sendSentryAlert(error);
        console.log("error: ", error);
        setAlert({
          status: true,
          message: "Error fetching data.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    getPassengerPaymentDetails();
  }, []);

  // Resetting active page if filtered data is less than current page
  useEffect(() => {
    if (activePage > totalPages) {
      setActivePage(totalPages);
    }
  }, [filteredData]);

  if (loading) {
    return <Spinner />;
  }


  return (
    <section className="!mx-auto px-2 py-5 w-full">
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
      <Card shadow={false}>
        <CardHeader
          floated={false}
          shadow={false}
          className="rounded-none flex gap-2 flex-col md:flex-row items-start justify-between"
        >
          <div className="w-full mb-2">
            <Typography className="!font-bold" color="blue-gray">
              Passenger Billing Information
            </Typography>
            <Typography
              className="mt-1 !font-normal !text-gray-600"
              variant="small"
            >
              Passenger invoices.
            </Typography>
          </div>
          <div className="flex items-center w-full shrink-0 gap-4 md:w-max">
            <div className="w-full md:w-72">
              <Input
                size="lg"
                label="Search"
                icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} // Update search query
              />
            </div>
            {/* <Button variant="outlined" className="flex items-center gap-2">
              24h
              <ChevronDownIcon strokeWidth={3} className="w-3 h-3" />
            </Button> */}
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4 !p-4">
          {filteredData &&
            filteredData.length &&
            filteredData.map((props, key) => <BillingCard key={key} {...props} />)}

          {filteredData && filteredData.length === 0 && (
            <Typography className="text-center text-gray-600">
              No results found.
            </Typography>
          )}
        </CardBody>
      </Card>

      <section className="py-4 px-4">
        <div className="flex items-center gap-8 justify-between">
          <Typography variant="small" className="font-bold text-gray-600">
            Page <strong className="text-gray-900">{activePage}</strong> of{" "}
            <strong className="text-gray-900">
              {filteredData?.length && Math.ceil(filteredData.length / itemsPerPage)}
            </strong>
          </Typography>
          <div className="flex gap-4 items-center">
            <Button
              size="sm"
              variant="outlined"
              onClick={handlePrev}
              disabled={activePage === 1}
              className="flex gap-1 items-center border-gray-300"
            >
              <ChevronLeftIcon strokeWidth={3} className="h-3 w-3" />
              prev
            </Button>
            <Button
              size="sm"
              variant="outlined"
              onClick={handleNext}
              disabled={
                activePage === totalPages ||
                (currentData && currentData.length === 0)
              }
              className="flex gap-1 items-center border-gray-300"
            >
              next
              <ChevronRightIcon strokeWidth={3} className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </section>
    </section>
  );
}

export default PassengerInvoicesComponent;

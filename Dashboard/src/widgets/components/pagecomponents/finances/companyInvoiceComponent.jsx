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
  BriefcaseIcon,
  CloudArrowDownIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/solid";
import GeneralAlert from "@/widgets/alerts/general";

import { fetchOrganisationInvoiceData } from '@/apis/finances'; // Import your API function

function BillingCard({ name, statistics, type, bookingBreakdown }) {
  return (
    <Card shadow={false} className="rounded-lg border border-gray-300 p-4">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="border border-gray-200 p-2.5 rounded-lg">
            <BriefcaseIcon className="h-6 w-6 text-gray-900" />
          </div>
          <div>
            <Typography variant="small" color="blue-gray" className="mb-1 font-bold">
              {name}
            </Typography>
            <Typography className="!text-gray-600 text-xs font-normal">
              {type}
            </Typography>
          </div>
        </div>
        <div>
          {bookingBreakdown && (
            <div>
              {Object.keys(bookingBreakdown).map((label) => (
                <div key={label} className="flex gap-1">
                  <Typography className="text-xs !font-medium !text-gray-600">
                    {label}:
                  </Typography>
                  <Typography className="text-xs !font-bold" color="blue-gray">
                    {bookingBreakdown[label]}
                  </Typography>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <Button size="sm" variant="text" color="red" className="flex items-center gap-2">
            <CloudArrowDownIcon className="h-4 w-4 text-red-500" />
            <Typography className="!font-semibold text-xs text-red-500 md:block hidden">
              Download
            </Typography>
          </Button>
        </div>
      </div>
    </Card>
  );
}

function CompanyInvoicesComponent() {
  const [activePage, setActivePage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(""); // State to track search input
  const [billingData, setBillingData] = useState([]); // State to hold the fetched data
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  const itemsPerPage = 2;
  const totalPages = Math.ceil(billingData.length / itemsPerPage);

  // Fetch the data when component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await fetchOrganisationInvoiceData();
        setBillingData(data); // Set the fetched data
        setLoading(false);
      } catch (error) {
        setAlert({
          status: true,
          message: "Error fetching data.",
          type: "error",
        });
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  // Filtering the data based on the search query
  const filteredData = billingData && billingData.length && billingData.filter((item) => {
    const lowerQuery = searchQuery && searchQuery.length &&searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(lowerQuery) ||
      item.type.toLowerCase().includes(lowerQuery) ||
      Object.values(item.bookingBreakdown).some((value) =>
        value.toString().toLowerCase().includes(lowerQuery)
      )
    );
  });

  // Paginate the filtered data
  const currentData = filteredData && filteredData.length && filteredData.slice(
    (activePage - 1) * itemsPerPage,
    activePage * itemsPerPage
  );

  return (
    <section className="!mx-auto px-2 py-5 w-full">
      <Card shadow={false}>
        <CardHeader
          floated={false}
          shadow={false}
          className="rounded-none flex gap-2 flex-col md:flex-row items-start justify-between"
        >
          <div className="w-full mb-2">
            <Typography className="!font-bold" color="blue-gray">
              Organisation Billing Information
            </Typography>
            <Typography className="mt-1 !font-normal !text-gray-600" variant="small">
              Organisations invoices.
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
            <Button variant="outlined" className="flex items-center gap-2">
              24h
              <ChevronDownIcon strokeWidth={3} className="w-3 h-3" />
            </Button>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-4 !p-4">
          {loading ? (
            <Spinner />
          ) : alert.status ? (
            <Typography className="text-center text-red-500">{alert.message}</Typography>
          ) : currentData.length > 0 ? (
            currentData.map((props, key) => <BillingCard key={key} {...props} />)
          ) : (
            <Typography className="text-center text-gray-600">No results found.</Typography>
          )}
        </CardBody>
      </Card>

      {/* Pagination Section */}
      <section className="py-4 px-4">
        <div className="flex items-center gap-8 justify-between">
          <Typography variant="small" className="font-bold text-gray-600">
            Page <strong className="text-gray-900">{activePage}</strong> of{" "}
            <strong className="text-gray-900">{filteredData?.length && Math.ceil(filteredData.length / itemsPerPage)}</strong>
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
              disabled={activePage === totalPages || currentData && currentData.length && currentData.length === 0}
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

export default CompanyInvoicesComponent;

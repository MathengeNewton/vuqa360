import React from "react";
import PropTypes from "prop-types";
import { Card, CardHeader, CardBody, CardFooter, Typography, Button, Input, Tabs, TabsHeader, Tab } from "@material-tailwind/react";
import { UserPlusIcon, ChevronUpDownIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { format } from "date-fns";

const ReusableTable = ({ headers, data, renderRow, statistics }) => {
  // Function to handle export to PDF
  const exportToPDF = () => {
    // PDF export logic here
  };

  // Function to handle export to Excel
  const exportToExcel = () => {
    // Excel export logic here
  };

  return (
    <Card className="h-full w-full">
      <CardHeader floated={false} shadow={false} className="rounded-none">
        <div className="mb-8 flex items-center justify-between gap-8">
          <div>
            <Typography variant="h5" color="blue-gray">
              User Statistics
            </Typography>
            <div className="flex gap-4 mt-4">
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Total Users</Typography>
                <Typography variant="h4">{statistics.totalUsers}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">CAP Admins</Typography>
                <Typography variant="h4">{statistics.capAdmins}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Passengers</Typography>
                <Typography variant="h4">{statistics.passengers}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Active Users</Typography>
                <Typography variant="h4">{statistics.activeUsers}</Typography>
              </Card>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button className="flex items-center gap-3" size="sm">
              <UserPlusIcon strokeWidth={2} className="h-4 w-4" /> Create User
            </Button>
            <Button className="flex items-center gap-3" size="sm" onClick={exportToExcel}>
              Export to Excel
            </Button>
            <Button className="flex items-center gap-3" size="sm" onClick={exportToPDF}>
              Export to PDF
            </Button>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <Tabs value="all" className="w-full md:w-max">
            <TabsHeader>
              <Tab value="all">All Users</Tab>
              <Tab value="capAdmins">CAP Admins</Tab>
              <Tab value="passengers">Passengers</Tab>
            </TabsHeader>
          </Tabs>
          <div className="w-full md:w-72">
            <Input label="Search" icon={<MagnifyingGlassIcon className="h-5 w-5" />} />
          </div>
        </div>
      </CardHeader>
      <CardBody className="overflow-scroll px-0">
        <table className="mt-4 w-full min-w-max table-auto text-left">
          <thead>
            <tr>
              {headers.map((head, index) => (
                <th
                  key={head}
                  className="cursor-pointer border-y border-blue-gray-100 bg-blue-gray-50/50 p-4 transition-colors hover:bg-blue-gray-50"
                >
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="flex items-center justify-between gap-2 font-normal leading-none opacity-70"
                  >
                    {head}{" "}
                    {index !== headers.length - 1 && (
                      <ChevronUpDownIcon strokeWidth={2} className="h-4 w-4" />
                    )}
                  </Typography>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className={`py-3 px-5 ${index === data.length - 1 ? "" : "border-b border-blue-gray-50"}`}>
                {renderRow(row)}
              </tr>
            ))}
          </tbody>
        </table>
      </CardBody>
      <CardFooter className="flex items-center justify-between border-t border-blue-gray-50 p-4">
        <Typography variant="small" color="blue-gray" className="font-normal">
          Page 1 of 10
        </Typography>
        <div className="flex gap-2">
          <Button variant="outlined" size="sm">
            Previous
          </Button>
          <Button variant="outlined" size="sm">
            Next
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

ReusableTable.propTypes = {
  headers: PropTypes.arrayOf(PropTypes.string).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  renderRow: PropTypes.func.isRequired,
  statistics: PropTypes.shape({
    totalUsers: PropTypes.number,
    capAdmins: PropTypes.number,
    passengers: PropTypes.number,
    activeUsers: PropTypes.number,
  }).isRequired,
};

export default ReusableTable;

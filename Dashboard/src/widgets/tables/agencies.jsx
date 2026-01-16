import React from 'react';
import { Card, CardHeader, CardBody, Typography, CardFooter, Chip } from '@material-tailwind/react';
import { UserPlusIcon } from "@heroicons/react/24/solid";
import { ChevronUpDownIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { Input, Button, Tabs, TabsHeader, Tab } from "@material-tailwind/react";
import { format } from 'date-fns';


export function SortableTable({ agencies }) {
  
  const TABLE_HEAD = ["Name", "Staff Count", "Subagencies", "Date Created", "Agency Type", "Departments"];

  // Function to handle export to PDF
  const exportToPDF = () => {
      // const doc = new jsPDF();
      // autoTable(doc, {
      //   head: [TABLE_HEAD],
      //   body: agencies.map(agency => [
      //     agency.name,
      //     agency.staffcount,
      //     agency.subagencies,
      //     format(new Date(agency.date_created), 'PP'),
      //     agency.agency_type,
      //     agency.departments
      //   ]),
      // });
      // doc.save("Agencies.pdf");
  };

  // Function to handle export to Excel
  const exportToExcel = () => {
    // const worksheet = XLSX.utils.json_to_sheet(agencies);
    // const workbook = XLSX.utils.book_new();
    // XLSX.utils.book_append_sheet(workbook, worksheet, "Agencies");
    // XLSX.writeFile(workbook, "Agencies.xlsx");
  };


  const getStatistics = () => {
    const totalAgencies = agencies.length;
    const capAgencies = agencies.filter(a => a.agency_type === "CAPACCOUNT").length;
    const superCapAgencies = agencies.filter(a => a.agency_type === "SUPERCAPACCOUNT").length;
    const activeAgencies = agencies.filter(a => a.isActive).length;

    return { totalAgencies, capAgencies, superCapAgencies, activeAgencies };
  };

  const { totalAgencies, capAgencies, superCapAgencies, activeAgencies } = getStatistics();


  return (
    <Card className="h-full w-full">
      <CardHeader floated={false} shadow={false} className="rounded-none">
        <div className="mb-8 flex items-center justify-between gap-8">
        <div>
            <Typography variant="h5" color="blue-gray">
              Agency Statistics
            </Typography>
            <div className="flex gap-4 mt-4">
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Total Agencies</Typography>
                <Typography variant="h4">{totalAgencies}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">CAP Agencies</Typography>
                <Typography variant="h4">{capAgencies}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Super CAP Agencies</Typography>
                <Typography variant="h4">{superCapAgencies}</Typography>
              </Card>
              <Card className="w-1/4 p-4">
                <Typography variant="h6">Active Agencies</Typography>
                <Typography variant="h4">{activeAgencies}</Typography>
              </Card>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button className="flex items-center gap-3" size="sm">
              <UserPlusIcon strokeWidth={2} className="h-4 w-4" /> Create Agency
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
              {/* Your tabs rendering here */}
            </TabsHeader>
          </Tabs>
          <div className="w-full md:w-72">
            <Input
              label="Search"
              icon={<MagnifyingGlassIcon className="h-5 w-5" />}
            />
          </div>
        </div>
      </CardHeader>
      <CardBody className="overflow-scroll px-0">
        <table className="mt-4 w-full min-w-max table-auto text-left">
          <thead>
            <tr>
              {TABLE_HEAD.map((head, index) => (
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
                    {index !== TABLE_HEAD.length - 1 && (
                      <ChevronUpDownIcon strokeWidth={2} className="h-4 w-4" />
                    )}
                  </Typography>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agencies.map((agency) => (
              <tr key={agency.id}>
                <td className="p-4 border-b border-blue-gray-50">
                  <div className="flex items-center gap-3">
                    <Typography
                      variant="small"
                      color="blue-gray"
                      className="font-normal"
                    >
                      {agency.name}
                    </Typography>
                  </div>
                </td>               
                <td className="p-4 border-b border-blue-gray-50">
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal"
                  >
                    {agency.staffcount}
                  </Typography>
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal"
                  >
                    {agency.subagencies}
                  </Typography>
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal"
                  >
                    {format(new Date(agency.date_created), 'PPP')}
                  </Typography>
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal"
                  >
                    {agency.agency_type}
                  </Typography>
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  <Typography
                    variant="small"
                    color="blue-gray"
                    className="font-normal"
                  >
                    {agency.departments}
                  </Typography>
                </td>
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
}

// Panel Card component for displaying statistics
const PanelCard = ({ title, value }) => (
  <Card className="flex-1 p-4">
    <Typography variant="h6" color="blue-gray" className="mb-2">
      {title}
    </Typography>
    <Typography variant="h4" className="font-bold">
      {value}
    </Typography>
  </Card>
);

export default SortableTable;

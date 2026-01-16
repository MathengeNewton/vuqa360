import { useState } from "react";
import { ReportsNavbarSection } from "@/widgets/components/pagecomponents/reports/reportsNavBar";
import { TripsReportComponent } from "@/widgets/components/pagecomponents/reports/tripsReportsComponent";
import { BookingsReportComponent } from "@/widgets/components/pagecomponents/reports/bookingsReportComponent";
import { UserDispatchInvoiceReports } from "@/pages/dashboard/reports/userInvoices";
import { PassengerSpendingReportComponent } from "@/pages/dashboard/reports/passengerSpending";
import { DriverReportComponent } from "@/pages/dashboard/reports/driverTripsReport";

export function DispatchInvoiceReports() {
  const [reportType, setReportType] = useState([
    { name: "Bookings Reports", id: "bookings_report" },
    { name: "Trips Reports", id: "trips_report" },
    { name: "Passenger Spending", id: "passenger_spending" },
    { name: "Invoice Reports", id: "invoice_report" },
    { name: "Driver Trips Report", id: "driver_report" },
  ]);

  const [selectedReportType, setSelectedReportType] = useState(null);  

  const handleReportTypeChange = (selectedValue) => {
    const selectedType = reportType.find((type) => type.id === selectedValue);
    setSelectedReportType(selectedType);
  };

  return (
    <div className="h-full w-full">
      {/* Navbar component with report selection handling */}
      <ReportsNavbarSection
        onReportSelect={handleReportTypeChange}
        selectedReportType={selectedReportType}
      />
      {/* Conditionally rendering the selected report */}
      {selectedReportType ? (
        selectedReportType.id === "bookings_report" ? (
          <BookingsReportComponent />
        ) : selectedReportType.id === "trips_report" ? (
          <TripsReportComponent />
        ) :  selectedReportType.id === "passenger_spending" ? (
          <PassengerSpendingReportComponent />
        ) : selectedReportType.id === "driver_report" ? (
          <DriverReportComponent />
        ) : null
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
          <div className="mb-8">
            <img src="/img/report-empty.svg" alt="Select Report" className="w-40 h-40" />
          </div>
          <h3 className="text-xl font-medium text-gray-900 mb-3">Ready to Dive Into Your Data?</h3>
          <p className="text-gray-500 text-center max-w-md">
            Choose a report type above to unlock valuable insights about your bookings and trips. 
            Your data is just a click away from revealing its story.
          </p>
        </div>
      )}
    </div>
  );
}

export default DispatchInvoiceReports;

import React from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const ClientBookingsComponent = ({ clients }) => {

    const headers = [
        "Id",
        "Status",
        "Booking Date",
        "Trip Date",
        "Passenger Name",
        "Session",
        "Route Code",
        "Stage",
    ];
    
    const columns = [
        "booking_id",
        "status",
        "bookingDate",
        "tripDate",
        "passengerName",
        "leg",
        "routeCode",
        "currentStage"
    ];

  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={clients}
      sortableColumns={[0,1,2, 3]}
      titleColumnIndex={0}
      searchEnabled={true}
      settingsColumn={false}
      titleClickable={true}
      titleClickableUrl="/dashboard/bookings/:id"
    />
  );
};

export default ClientBookingsComponent;

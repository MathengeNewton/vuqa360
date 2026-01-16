import React, { useState, useEffect } from "react";
import { Spinner, Typography } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const TripsTable = ({ trips, statistics }) => {
    const [filterTerms, setFilterTerms] = useState([]); 
    const [secondFilterTerms, setSecondFilterTerms] = useState([]);
    const [thirdFilterTerms, setThirdFilterTerms] = useState([]);
    const [fourthFilterTerms, setFourthFilterTerms] = useState([]);

  
      const filterStatus = () => {
        const statuses = [
          ...new Set(trips.map((b) =>b.trip_status )),
        ].filter(Boolean);

        setFilterTerms(statuses); 
      }
      const routeFilter= () => {
        const routes = [
          ...new Set(trips.map((b) => b.route_code)),
        ].filter(Boolean);
        setSecondFilterTerms(routes);
      }
      const sessionFilter= () => {
        const sessions = [
          ...new Set(trips.map((b) => b.session)),
        ].filter(Boolean);
        setThirdFilterTerms(sessions);
      }
      const clientFilter= () => {
        const clients = [
          ...new Set(trips.map((b) => b.client)),
        ].filter(Boolean);
        setFourthFilterTerms(clients);
      }
      useEffect(() => {      
        filterStatus();
        routeFilter();
        sessionFilter();
        clientFilter();
      },[trips]);

      console.log("statusesstatuses:", trips);

    const headers = ["Trip Date", "Trip Code","Session","Route Code", "Route Type","Client", "Status", "Bookings", "Dispatch Count"];
    const columns = ["trip_date", "code","session","route_code","route_type" ,"client", "trip_status", "tripBookings", "trip_dispatch_count"]

  
    return (
        <ReusableTableComponent
            headers={headers}
            columns={columns}
            data={trips}
            statistics={statistics}
            sortableColumns={[0, 1, 2, 3, 4, 5]}
            titleColumnIndex={0}
            searchEnabled={true}
            titleClickable={true}
            titleClickableUrl="/dashboard/trips/:id"
            settingsColumn={false}
            hideCreateButton={true}
            filterEnabled={true}
            filterLabel={"Status"}
            filterOptions={filterTerms}          
            secondFilterEnabled={true}
            secondFilterLabel={"Routes"}
            secondFilterOptions={secondFilterTerms}     
            thirdFilterEnabled={true}
            thirdFilterLabel={"Sessions"}
            thirdFilterOptions={thirdFilterTerms}      
            fourthFilterEnabled={true}
            fourthFilterLabel={"Clients"}
            fourthFilterOptions={fourthFilterTerms}
        />
    );
};


export default TripsTable;

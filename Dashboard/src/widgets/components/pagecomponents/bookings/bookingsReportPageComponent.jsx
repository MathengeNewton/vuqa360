import React, { useState, useEffect } from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";

const BookingsReportPageComponent = ({ bookings, dataBreakdown, applyFilters }) => {
  const [filterTerms, setFilterTerms] = useState([]); 
  const [secondFilterTerms, secondFetFilterTerms] = useState([]); 
  const [ thirdFilterTerms, setThirdFilterTerms] = useState([]); 
  const [ fourthFilterTerms, setFourthFilterTerms] = useState([]); 
  const [ fifthFilterTerms, setFifthFilterTerms ] = useState([]);

  useEffect(() => {
    const filterAgencies = () => {
      const agencies = [
        ...new Set(bookings.map((b) => b.agency)),
      ].filter(Boolean);
      setFilterTerms(agencies); 
    }

  const filterStatus = () => {
    const statuses = [
      ...new Set(bookings.map((b) => b.status)),
    ].filter(Boolean);
    secondFetFilterTerms(statuses); 
  }

  const routeTypeFilter= () => {
    const route_types = [
      ...new Set(bookings.map((b) => b.route_type)),
    ].filter(Boolean);
    setThirdFilterTerms(route_types); 
  }
  const sessionFilter= () => {
    const sessions = [
      ...new Set(bookings.map((b) => b.trip_leg)),
    ].filter(Boolean);
    setFourthFilterTerms(sessions); 
  }
  const routesFilter= () => {
    const routes = [
      ...new Set(bookings.map((b) => b.route_code)),
    ].filter(Boolean);
    setFifthFilterTerms(routes); 
  }
  routeTypeFilter();
  filterAgencies();
  filterStatus();
  sessionFilter();
  routesFilter();
},[]);


  const headers = ["Id","Date","Session","Passenger","Index Number","Agency","Contract End Date","Route", "Stage","Pickup Location","Pickup Time","Dropoff Location","Drop Off Time","Vehicle","Vehicle Capacity","Cost/KM" ,"Driver","Distance","Total Cost"];
  const columns = [ "booking_code","tripDate","session","passengerName","passengerIndexNumber","agency","passengerContractExpiry","route_code","stage","pickUpLocation","board_time","dropOffLocation","alight_time","vehicle","vehicleCapacity","costPerKM","driver","distanceTravelled","cost"];

  return (
    <>
      
      { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={bookings || []}
        sortableColumns={[0, 1, 2, 3, 4, 5]}
        titleColumnIndex={0}
        searchEnabled={true}
        settingsColumn={false}
        titleClickable={false}
        filterEnabled={true}
        filterLabel={"Client"}
        filterOptions={filterTerms}
        hideCreateButton = {true}
        secondFilterEnabled={true}
        secondFilterLabel={"Status"}
        secondFilterOptions={secondFilterTerms}
        thirdFilterEnabled={true}
        thirdFilterLabel={"Route Category"}
        thirdFilterOptions={thirdFilterTerms}

        fourthFilterEnabled={true}
        fourthFilterLabel={"Session"}
        fourthFilterOptions={fourthFilterTerms}

        fifthFilterEnabled={true}
        fifthFilterLabel={"Routes"}
        fifthFilterOptions={fifthFilterTerms}

        dataBreakdown={dataBreakdown}
        serverSideFiltering={true}
        onApplyFilters={applyFilters}
      />
    </>
  );
};



export default BookingsReportPageComponent;

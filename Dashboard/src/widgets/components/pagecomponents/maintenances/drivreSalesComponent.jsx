import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Typography, Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchDriverSales } from "@/apis/maintenances"
const DriverSalesComponent = ({ id }) => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  useEffect(() => {
    setAlert({ status: false, message: '', type: '' });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const data = await fetchDriverSales(token, id);
        if (data) {
            setSales(data);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch sales.",
            type: 'error',
          });
        }
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: 'We are having trouble fetching sales.',
          type: 'error',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const headers = [ "Trip Code", "Route", "Dispatch", "Distance Covered", "Vehicle", "Passenger","Time"];
  const columns = [ "trip_code","route", "dispatch", "distance","vehicle_registration","passengers", "trip_date"];


  if (loading) {
    return <Spinner />;
  }

  return (
    <>      
      { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={ sales || []}
        sortableColumns={[0, 1, 2, ]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={false}
        settingsColumn={false}
        hideCreateButton = {true}
      />
    </>
  );
};

export default DriverSalesComponent;

import React, { useState, useEffect } from "react";
import { Typography, Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import {fetchChargeData} from "@/apis/maintenances";
const formatDate = (dateString) => {
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  const date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  return date.toLocaleString('en-GB', options).replace(',', '');
};

const ChargesComponent = ({  }) => {
  const headers = ["Vehicle Type", "Vehicle Capacity", "Fuel Consumption(KM/ltr)", "Cost Per Litre (USD)", "Driver Cost (USD/Hr)","Charge Per Km (USD)","Date Created", "Last Modified"];
  const columns = ["vehicle_type", "vehicle_capacity", "km_litre", "cost_litre","driver_cost_hr", "charge_per_km","created_at", "updated_at"];

  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  useEffect(() => {
    const getVehicles = async () => {
      try {
        const token = localStorage.getItem('token');
        const data = await fetchChargeData(token);
        setCharges(data);
      } catch (error) {
        sendSentryAlert(error);
        setAlert({ status: true, message: 'Error fetching charges.', type: 'error' });
      } finally {
        setLoading(false);
      }
    };

    getVehicles();
  }, [])

  if(loading){
      return <Spinner />
  }

  return (
      <>
        { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
        <ReusableTableComponent
          headers={headers}
          columns={columns}
          data={charges || []}
          sortableColumns={[0, 3]}
          titleColumnIndex={0}
          searchEnabled={true}
          titleClickable={false}
          settingsColumn={false}
          createEntityLink="/dashboard/charges/create"
        />
      </>
    )
};

export default ChargesComponent;

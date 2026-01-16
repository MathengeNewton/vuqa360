import React, { useState, useEffect } from "react";
import { Spinner, Typography } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import { fetchChargeChartData } from "@/apis/maintenances";

const FuelChargeChartComponent = ({}) => {
  const headers = ["Charge (Ksh)", "Status", "Date Created"];
  const columns = ["fuel_charge", "status", "created_at"];

  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  useEffect(() => {
    const getVehicles = async () => {
      try {
        const token = localStorage.getItem("token");
        const data = await fetchChargeChartData(token);
        const updatedCharges = data?.charges?.map((charge) => ({
          ...charge,
          status: charge.is_active ? "Active" : "Inactive",
        }));
        setCharges(updatedCharges);
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "Error fetching charges.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    getVehicles();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
        <Spinner className="h-8 w-8 text-blue-500 mb-3" />
        <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
      </div>
    );
  }

  return (
    <>
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={charges || []}
        sortableColumns={[0, 3]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={true}
        titleClickableUrl="/dashboard/finance/manage/:id"
        settingsColumn={false}
        createEntityLink="/dashboard/fuel-charges/create"
      />
    </>
  );
};

export default FuelChargeChartComponent;

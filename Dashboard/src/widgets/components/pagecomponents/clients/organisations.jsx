import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Typography, Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchDepartments } from "@/apis/clients";
const formatDate = (dateString) => {
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  };

  const date = new Date(dateString);
  if (isNaN(date)) return dateString;

  return date.toLocaleString("en-GB", options).replace(",", "");
};

const OrganisationsTable = ({ id }) => {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const orgs = await fetchDepartments(token, id);
        if (orgs) {
          setOrgs(orgs?.result);
          setLoading(false);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch organizations.",
            type: "error",
          });
          setLoading(false);
        }
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching organizations.",
          type: "error",
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const headers = ["name", "Staff count", "Routes", "Date Created"];
  const columns = ["name", "staffcount", "route_type", "date_created"];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center  px-4">
        <Spinner className="h-8 w-8  text-blue-500 mb-4" />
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
        data={orgs || []}
        sortableColumns={[0, 1, 2, 3, 4, 5]}
        titleColumnIndex={0}
        searchEnabled={true}
        settingsColumn={false}
        hideCreateButton={false}
        titleClickable={true}
        title="agency_agencies"
        titleClickableUrl="/dashboard/clients/:id"
        createEntityLink={`/dashboard/clients/${id}/create-agency`}
      />
    </>
  );
};

export default OrganisationsTable;

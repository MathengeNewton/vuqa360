import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Typography, Spinner } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchOrgAdmins } from "@/apis/clients";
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

const OrgAdmins = ({ id }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filterTerms, setFilterTerms] = useState([]);

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const users = await fetchOrgAdmins(token, id);
        if (users) {
          setUsers(users);
          const agencies = [...new Set(users.map((b) => b.agency))].filter(
            Boolean
          );
          console.log(agencies);

          setFilterTerms(agencies);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch users.",
            type: "error",
          });
        }
      } catch (error) {
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching users.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const headers = [
    "Name",
    "Email",
    "Mobile Number",
    "Index Number",
    "Role",
    "Agency",
    "Account Status",
    "Account Type",
    "Last Activity",
  ];
  const columns = [
    "username",
    "email",
    "mobileNumber",
    "index_no",
    "role",
    "agency",
    "status",
    "account_type",
    "lastActivity",
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  return (
    <>
      {alert.status && <GeneralAlert props={{ ...alert, setAlert }} />}
      <ReusableTableComponent
        headers={headers}
        columns={columns}
        data={users || []}
        sortableColumns={[0, 1, 2, 3, 4, 5]}
        titleColumnIndex={0}
        searchEnabled={true}
        titleClickable={true}
        titleClickableUrl="/dashboard/users/:id"
        settingsColumn={false}
        filterEnabled={true}
        title="agency_admins"
        filterLabel={"Agency"}
        filterOptions={filterTerms}
        createEntityLink={`/dashboard/clients/create-user/${id}`}
      />
    </>
  );
};

export default OrgAdmins;

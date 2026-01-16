import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Typography,
  Spinner,
  Card,
  CardHeader,
  CardBody,
} from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchOrgPeople } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";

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

// Utility function to format numbers with commas
const formatNumber = (number) => {
  return Number(number).toLocaleString("en-US");
};

const OrgPeople = ({ id }) => {
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [filterTerms, setFilterTerms] = useState([]);

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const users = await fetchOrgPeople(token, id);

        if (users) {
          setUsers(users.people);
          setUserStats([
            { label: "Total", value: users.people.length || 0 },
            { label: "Active", value: users.active_users || 0 },
            { label: "Inactive", value: users.inactive_users || 0 },
            { label: "Nearing Expiry", value: users.nearing_expiry || 0 },
          ]);

          const agencies = [
            ...new Set(users.people.map((b) => b.agency)),
          ].filter(Boolean);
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
    "Mobile",
    "Index",
    "Agency",
    "Status",
    "Type",
    "Expiry",
  ];

  const columns = [
    "username",
    "email",
    "mobileNumber",
    "index_no",
    "agency",
    "status",
    "account_type",
    "contract_expiry",
  ];

  // Responsive statistics cards
  const renderStatsCards = () => (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6 px-4 sm:px-0">
      {userStats.map((stat, index) => (
        <div
          key={index}
          className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg shadow-sm border border-blue-100"
        >
          <Typography
            variant="small"
            color="blue-gray"
            className="font-medium mb-1 text-xs sm:text-sm uppercase tracking-wide"
          >
            {stat.label}
          </Typography>
          <Typography
            variant="h5"
            color="blue"
            className="font-bold text-base sm:text-lg"
          >
            {formatNumber(stat.value)}
          </Typography>
        </div>
      ))}
    </div>
  );

  // Enhanced loading state
  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 w-full">
      <Spinner className="h-8 w-8  text-blue-500 mb-4 animate-spin" />
      <Typography className="text-gray-600 text-center text-sm sm:text-base">
        Loading users...
      </Typography>
    </div>
  );

  // Responsive alert container
  const renderAlert = () => (
    <div className="w-full px-4 sm:px-6 mb-6">
      <GeneralAlert props={{ ...alert, setAlert }} />
    </div>
  );

  if (loading) {
    return (
      <div className="w-full bg-white rounded-lg shadow-sm border">
        <div className="p-0">{renderLoading()}</div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gray-50  pt-4  ">
      {/* Alert */}
      {alert.status && renderAlert()}

      {/* Main Container - Full Width */}
      <div className="w-full ">
        <Card className="w-full overflow-hidden shadow-sm border pt-6">
          {/* Header with Title and Stats */}
          <CardHeader className="bg-white pb-6 px-4 sm:px-6">
            <div className="flex flex-col gap-4">
              {/* Title Section */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <Typography
                  variant="h3"
                  color="blue-gray"
                  className="font-bold text-lg sm:text-xl md:text-2xl"
                >
                  Users & People
                </Typography>

                {/* Settings/Create Actions - Responsive */}
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                  <div className="flex-1 sm:flex-none">
                    {/* Add user button or settings icon can go here */}
                  </div>
                </div>
              </div>

              {/* Statistics - Responsive Grid */}
              {userStats.length > 0 && renderStatsCards()}
            </div>
          </CardHeader>

          {/* Table Content */}
          <CardBody className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <ReusableTableComponent
                headers={headers}
                columns={columns}
                statistics={userStats}
                data={users || []}
                sortableColumns={[0, 1, 2, 3, 4, 5]}
                titleColumnIndex={0}
                searchEnabled={true}
                titleClickable={true}
                titleClickableUrl="/dashboard/users/:id"
                filterEnabled={true}
                filterLabel="Agency"
                title="agency_people"
                filterOptions={filterTerms}
                settingsColumn={true}
                hideCreateButton={false}
                className="min-w-full table-auto"
                responsive={true}
                mobileBreakpoint="sm"
                tableWrapperClassName="px-4 sm:px-6 py-4"
                enableStickyHeader={true}
                enableHorizontalScroll={true}
              />
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

OrgPeople.propTypes = {
  id: PropTypes.string.isRequired,
};

OrgPeople.defaultProps = {
  id: "",
};

export default OrgPeople;

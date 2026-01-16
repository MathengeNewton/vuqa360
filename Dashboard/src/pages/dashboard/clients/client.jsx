import React, { useEffect, useState } from "react";
import { Card, CardBody, Typography, Spinner } from "@material-tailwind/react";
import OrgBookings from "@/widgets/components/pagecomponents/clients/orgBookings";
import OrganisationsTable from "@/widgets/components/pagecomponents/clients/organisations";
import OrgPeople from "@/widgets/components/pagecomponents/clients/orgPeople";
import OrgAdmins from "@/widgets/components/pagecomponents/clients/orgAdmins";
import OrgTariffs from "@/widgets/components/pagecomponents/clients/orgTariffs";
import OrgDepartments from "@/widgets/components/pagecomponents/clients/orgDepartments";
import OrganisationManagement from "@/widgets/components/pagecomponents/clients/organisationManagement";
import { fetchOrganisation, fetchSubOrganisation } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";
import { useParams, useNavigate } from "react-router-dom";
import {
  CloudIcon,
  UserGroupIcon,
  Cog8ToothIcon,
  TruckIcon,
  BuildingStorefrontIcon,
  AdjustmentsHorizontalIcon,
  ArrowLeftCircleIcon,
  BuildingLibraryIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/solid";

export function OrganisationDetails() {
  const [organisation, setOrganisation] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [selectedNav, setSelectedNav] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("userDetails"));

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const organisations =
        userData.roles === "CAPADMIN"
          ? await fetchSubOrganisation(token, id)
          : await fetchOrganisation(token, id);

      if (organisations) {
        setOrganisations(organisations);
        setOrganisation(organisations.agency);
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message: "Unable to fetch client at this time.",
          type: "error",
        });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "We are having trouble fetching client data. Try again.",
        type: "error",
      });
    }
  };

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);
    fetchData();
  }, [id]);

  useEffect(() => {
    organisation?.agencyType === "SUPERCAPACCOUNT"
      ? setSelectedNav("agencies")
      : setSelectedNav("bookings");
  }, [organisation]);

  useEffect(() => {
    localStorage.setItem("clientId", id);
  }, [id]);

  const handleNavClick = (navItem) => {
    setSelectedNav(navItem);
    setIsMobileMenuOpen(false); // Close mobile menu on selection
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const navItems = [
    {
      key: "bookings",
      label: "Bookings",
      icon: CloudIcon,
      alwaysShow: true,
    },
    {
      key: "people",
      label: "People",
      icon: UserGroupIcon,
      alwaysShow: true,
    },
    {
      key: "admins",
      label: "Admins & Approvers",
      icon: BuildingLibraryIcon,
      alwaysShow: true,
    },
    {
      key: "settings",
      label: "Management",
      icon: Cog8ToothIcon,
      alwaysShow: true,
    },
    ...(organisation.agencyType === "SUPERCAPACCOUNT"
      ? [
          {
            key: "agencies",
            label: "Agencies/Departments",
            icon: BuildingStorefrontIcon,
            alwaysShow: false,
          },
          {
            key: "tariff",
            label: "Tariff",
            icon: AdjustmentsHorizontalIcon,
            alwaysShow: false,
          },
        ]
      : []),
  ];

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
          <Spinner className="h-8 w-8 text-blue-500 mb-3" />
          <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
        </div>
      );
    }

    if (alert.status) {
      return (
        <div className="w-full max-w-2xl mx-auto p-4">
          <GeneralAlert props={{ ...alert, setAlert }} />
        </div>
      );
    }

    const contentMap = {
      bookings: <OrgBookings id={id} />,
      people: <OrgPeople id={id} />,
      agencies: <OrganisationsTable id={id} />,
      admins: <OrgAdmins id={id} />,
      tariff: <OrgTariffs id={id} />,
      settings: (
        <OrganisationManagement
          formData={organisation}
          id={id}
          fetchData={fetchData}
        />
      ),
    };

    const selectedContent = contentMap[selectedNav];

    return selectedContent ? (
      <div className="p-4 sm:p-6">{selectedContent}</div>
    ) : null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="sm:flex sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                {organisation.name}
              </h1>
              <div className="mt-2 flex flex-col sm:flex-row gap-2 text-sm text-gray-600">
                <p>
                  Client Account Type:{" "}
                  {organisation.agencyType === "SUPERCAPACCOUNT"
                    ? "Client"
                    : "Agency"}
                </p>
                {organisation.route_type && (
                  <p>Routes Type: {organisation.route_type?.toLowerCase()}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Mobile Menu Toggle */}
          <div className="lg:hidden mb-4">
            <button
              onClick={toggleMobileMenu}
              className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-5 h-5 mr-2" />
              ) : (
                <Bars3Icon className="w-5 h-5 mr-2" />
              )}
              Menu
            </button>
          </div>

          {/* Mobile Menu Overlay - Fixed positioning with higher z-index */}
          {isMobileMenuOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={toggleMobileMenu}
              />

              {/* Mobile Menu - Fixed positioning above backdrop */}
              <div className="fixed top-0 left-0 w-full h-full bg-white z-50 lg:hidden overflow-y-auto">
                <div className="p-4 border-b bg-gray-50">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Menu
                    </h2>
                    <button
                      onClick={toggleMobileMenu}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <XMarkIcon className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <nav className="p-4 space-y-1">
                  <button
                    className="flex items-center justify-start w-full py-3 px-4 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 mb-2"
                    onClick={() => {
                      navigate(-1);
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <ArrowLeftCircleIcon className="h-5 w-5 mr-2 flex-shrink-0" />
                    <span className="text-sm font-medium">Back</span>
                  </button>

                  {navItems.map(
                    (item) =>
                      (item.alwaysShow ||
                        organisation.agencyType === "SUPERCAPACCOUNT") && (
                        <button
                          key={item.key}
                          className={`flex items-center justify-start w-full py-3 px-4 rounded-lg transition-colors text-left ${
                            selectedNav === item.key
                              ? "bg-blue-500 text-white shadow-sm"
                              : "text-gray-700 hover:bg-gray-50"
                          }`}
                          onClick={() => handleNavClick(item.key)}
                        >
                          <item.icon className="h-5 w-5 mr-3 flex-shrink-0" />
                          <span className="text-sm font-medium">
                            {item.label}
                          </span>
                        </button>
                      )
                  )}
                </nav>
              </div>
            </>
          )}

          {/* Desktop Sidebar Navigation */}
          <div className="hidden lg:block lg:w-64 bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              <button
                className="flex items-center justify-start w-full py-2 px-4 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 mb-2"
                onClick={() => navigate(-1)}
              >
                <ArrowLeftCircleIcon className="h-5 w-5 mr-2 flex-shrink-0" />
                Back
              </button>
            </div>

            <nav className="p-4 space-y-1">
              {navItems.map(
                (item) =>
                  (item.alwaysShow ||
                    organisation.agencyType === "SUPERCAPACCOUNT") && (
                    <button
                      key={item.key}
                      className={`flex items-center justify-start w-full py-3 px-4 rounded-lg transition-colors ${
                        selectedNav === item.key
                          ? "bg-blue-500 text-white shadow-sm"
                          : "bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                      onClick={() => handleNavClick(item.key)}
                    >
                      <item.icon className="h-5 w-5 mr-3 flex-shrink-0" />
                      <span className="text-sm font-medium truncate">
                        {item.label}
                      </span>
                    </button>
                  )
              )}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-white rounded-lg shadow-sm border overflow-hidden lg:ml-0">
            <Card className="h-full">
              <CardBody className="p-0 overflow-auto max-h-screen">
                {renderContent()}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrganisationDetails;

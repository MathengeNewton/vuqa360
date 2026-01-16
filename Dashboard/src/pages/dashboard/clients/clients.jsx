import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import ClientsTableComponent from "@/widgets/components/pagecomponents/clients/organisationsTable";
import { fetchOrganisations, fetchDepartments } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";

export function ClientsPageComponent() {
  const [clients, setClients] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const userData = JSON.parse(localStorage.getItem("userDetails"));

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const organisations =
          userData.roles === "CAPADMIN"
            ? await fetchDepartments(token, userData.agencyId)
            : await fetchOrganisations(token);

        if (organisations) {
          userData.roles === "CAPADMIN"
            ? setClients(organisations)
            : setClients(organisations.data);

          setStats([
            {
              label: "Clients",
              value: organisations?.statistics?.totalSuperCAP,
            },
            {
              label: "Agency/Departments",
              value: organisations?.statistics?.totalCAP,
            },
          ]);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch clients at this time. Try again.",
            type: "error",
          });
        }
      } catch (error) {
        console.error(error);
        sendSentryAlert(error);
        setAlert({
          status: true,
          message: "We are having trouble fetching clients data. Try again.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full">
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Clients
          </Typography>
        </CardHeader>

        <CardBody className="px-0 pt-0 pb-2">
          {loading ? (
            // Centered spinner
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base">
                Loading clients...
              </Typography>
            </div>
          ) : alert.status ? (
            <div className="w-full max-w-md mx-auto px-4">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : (
            <ClientsTableComponent clients={clients} statistics={stats} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default ClientsPageComponent;

import React, { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import DepartmentsComponent from "@/widgets/components/pagecomponents/clients/Departments";
import { fetchDepartments } from "@/apis/clients";
import sendSentryAlert from "@/utils/sentryUtil";
import GeneralAlert from "@/widgets/alerts/general";

export function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const userData = JSON.parse(localStorage.getItem("userDetails"));

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });

    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const departments = await fetchDepartments(token, userData.agencyId);
        if (departments) {
          setDepartments(departments.result);
          setLoading(false);
        } else {
          setAlert({
            status: true,
            message: "Unable to fetch departments at this time. Try again.",
            type: "error",
          });
          setLoading(false);
        }
      } catch (error) {
        console.log(error);
        setLoading(false);
        sendSentryAlert(error);
        setAlert({
          status: true,
          message:
            "We are having trouble fetching departments data. Try again.",
          type: "error",
        });
      }
    };

    fetchData();
  }, []);

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Departments
          </Typography>
        </CardHeader>
        {alert.status ? (
          <div className="w-1/2 mx-auto">
            <GeneralAlert props={{ ...alert, setAlert }} />
          </div>
        ) : null}
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[300px] py-10">
              <Spinner className="h-8 w-8 text-blue-500 mb-3" />
              <Typography className="text-gray-600 text-sm sm:text-base"></Typography>
            </div>
          ) : (
            <DepartmentsComponent clients={departments || []} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

export default DepartmentsPage;

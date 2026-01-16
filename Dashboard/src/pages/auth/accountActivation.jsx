import React, { useState, useEffect } from "react";

// @components
import {
  Card,
  Input,
  Button,
  CardBody,
  CardHeader,
  Typography,
  Spinner,
} from "@material-tailwind/react";

import { useParams } from "react-router-dom";
import GeneralAlert from "@/widgets/alerts/general";
import { fetchUserByActivationCode, activateDeactivateUser } from "@/apis/auth";

export function AccountCreationActivation() {
  const { code } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [isActionTaken, setIsActionTaken] = useState(false);

  const fetchData = async () => {
    try {
      const user = await fetchUserByActivationCode(code);
      console.log("user", user);
      if (user.status) {
        setUser(user.res);
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message: user.res,
          type: "error",
        });
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: error.message,
        type: "error",
      });
    }
  };

  const handleSubmit = async (action) => {
    try {
      setLoading(true);
      const updateUser = await activateDeactivateUser(user.id, action);
      if (updateUser.status) {
        setIsActionTaken(true);
        setAlert({
          status: true,
          message:
            action === "approve"
              ? `Account successfully activated for ${user?.email}`
              : `Account successfully discarded for ${user?.email}`,
          type: "success",
        });
        setLoading(false);
      } else {
        setAlert({
          status: true,
          message:
            updateUser.res || "An error occurred while processing your request",
          type: "error",
        });
      }
    } catch (e) {
      setAlert({
        status: true,
        message: e.message,
        type: "error",
      });
    }
  };

  useEffect(() => {
    setAlert({ status: false, message: "", type: "" });
    setLoading(true);

    fetchData();
  }, [code]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="6rem" />
      </div>
    );
  }

  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-8 bg-gray-50">
      <div className="w-full max-w-md">
        {alert.status && alert.type !== "success" && (
          <div className="mb-6">
            <GeneralAlert props={{ ...alert, setAlert }} />
          </div>
        )}
        <Card shadow={false} className="w-full border border-gray-300">
          <CardHeader
            shadow={false}
            floated={false}
            className="px-4 sm:px-8 md:px-24 py-6 md:py-14"
          >
            <div className="flex justify-center mb-6">
              <img
                className="h-24 sm:h-32 md:h-48 w-full max-w-xs object-contain"
                src="/img/SidewaysLogo.jpg"
                alt="Sideways Logo"
              />
            </div>
            <Typography
              variant="h1"
              color="blue-gray"
              className="mb-4 text-2xl sm:text-3xl md:text-4xl text-center"
            >
              Activate User Account
            </Typography>
            <div className="space-y-2 text-center">
              <Typography className="text-gray-600 text-sm sm:text-base font-normal max-w-sm mx-auto">
                New user account registered in your organisation. Please verify
                the user details:
              </Typography>
              <Typography className="text-gray-600 text-sm sm:text-base font-normal max-w-sm mx-auto">
                Name: {user?.username}
              </Typography>
              <Typography className="text-gray-600 text-sm sm:text-base font-normal max-w-sm mx-auto">
                Email: {user?.email}
              </Typography>
              <Typography className="text-gray-600 text-sm sm:text-base font-normal max-w-sm mx-auto">
                Phone: {user?.mobileNumber}
              </Typography>
            </div>
          </CardHeader>
          <CardBody className="px-4 sm:px-8 md:px-24 pb-6 md:pb-14">
            {alert.status && alert.type === "success" ? (
              <div className="text-center p-4">
                <div className="mb-4 text-green-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 mx-auto"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <Typography variant="h5" className="text-gray-900 font-medium">
                  {alert.message}
                </Typography>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  color="green"
                  className="w-full sm:w-auto flex-1"
                  onClick={() => handleSubmit("approve")}
                  disabled={loading || isActionTaken}
                >
                  {loading ? "Processing..." : "Approve Account"}
                </Button>
                <Button
                  size="lg"
                  color="red"
                  className="w-full sm:w-auto flex-1"
                  onClick={() => handleSubmit("discard")}
                  disabled={loading || isActionTaken}
                >
                  {loading ? "Processing..." : "Discard User Account"}
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </section>
  );
}

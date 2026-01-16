import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Input, Button, Typography, Spinner } from "@material-tailwind/react";
import authApi from "@/apis/auth";
import GeneralAlert from "@/widgets/alerts/general";
import sendSentryAlert from "@/utils/sentryUtil";

export function ActivateAccount() {
  const [formData, setFormData] = useState({ code: "" });
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [loading, setLoading] = useState(false);

  const handleInput = (e) => {
    setAlert({ status: false, message: "", type: "" });
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const activateAccount = await authApi.activateAccount(formData);
      if (activateAccount) {
        setLoading(false);
        setAlert({
          status: true,
          message:
            activateAccount.details ||
            "Your account has been activated. Login to continue.",
          type: "success",
        });
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message:
            activateAccount.details ||
            "Unable to activate your account at this time. Contact administrator",
          type: "error",
        });
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: "System unable to handle request. Contact your administrator.",
        type: "error",
      });
    }
  };

  return (
    <section className="min-h-screen flex flex-col lg:flex-row gap-4 items-center justify-center px-4 py-8 bg-gray-50">
      <div className="w-full lg:w-3/5 order-2 lg:order-1 mt-8 lg:mt-24">
        <div className="text-center max-w-md mx-auto">
          <Typography variant="h2" className="font-bold mb-4">
            Welcome
          </Typography>

          {alert.status ? (
            <div className="mb-6">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null}

          <Typography
            variant="paragraph"
            color="blue-gray"
            className="text-base sm:text-lg font-normal mb-8"
          >
            Enter the 6 digit code sent to your email.
          </Typography>
        </div>

        <form className="max-w-md mx-auto" onSubmit={handleSignIn}>
          <div className="mb-6">
            <Typography
              variant="small"
              color="blue-gray"
              className="mb-3 font-medium"
            >
              Activation code
            </Typography>
            <Input
              size="lg"
              name="code"
              type="text"
              value={formData.code}
              onChange={handleInput}
              required
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
              labelProps={{
                className: "before:content-none after:content-none",
              }}
            />
          </div>

          {loading ? (
            <Button className="mt-6" color="green" fullWidth variant="outlined">
              <Spinner className="mx-auto" />
            </Button>
          ) : (
            <Button type="submit" color="green" className="mt-6" fullWidth>
              Activate Account
            </Button>
          )}

          <div className="flex items-center justify-center gap-2 mt-6">
            <Typography
              variant="small"
              className="text-center text-blue-gray-500 font-medium"
            >
              <Link to="/auth/sign-in" className="text-gray-900">
                Back to login
              </Link>
            </Typography>
          </div>
        </form>
      </div>

      <div className="w-full lg:w-2/5 flex justify-center items-center order-1 lg:order-2">
        <img
          src="/img/SidewaysLogo.jpg"
          className="w-full max-w-md rounded-3xl object-cover"
          alt="Pattern"
        />
      </div>
    </section>
  );
}

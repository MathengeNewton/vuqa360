import { useState } from "react";
import { Input, Button, Typography, Spinner } from "@material-tailwind/react";
import { Link } from "react-router-dom";
import authApi from "@/apis/auth";
import GeneralAlert from "@/widgets/alerts/general";
import sendSentryAlert from "@/utils/sentryUtil";

export function RequestResetPassword() {
  const [userData, setUserData] = useState({ email: "" });
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setAlert({ status: false, message: "", type: "" });
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const resetPassword = await authApi.resetPassword(userData);
      if (typeof resetPassword === "object" && resetPassword !== null) {
        setAlert({
          status: true,
          message: `${resetPassword.details}.`,
          type: "error",
        });
        setLoading(false);
      } else if (typeof resetPassword === "boolean" && resetPassword) {
        setAlert({
          status: true,
          message: `Password Reset successful. An email with your new password was sent to ${userData.email}.`,
          type: "success",
        });
        setLoading(false);
        setUserData({ email: "" });
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message: "Unable to process your request. Please contact admin.",
          type: "error",
        });
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message:
          "System currently unable to handle your request. Contact your administrator.",
        type: "error",
      });
    }
  };

  return (
    <section className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side Image (Hidden on Mobile) */}
      <div className="hidden lg:flex w-[65%] bg-gray-100">
        <img
          src="/img/sideways.jpg"
          className="w-full h-full object-cover"
          alt="Login background"
        />
      </div>

      {/* Right Side Form Section */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 lg:px-16 py-8 lg:py-0 w-full lg:w-[35%]">
        <div className="w-full max-w-md">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex justify-center mb-8">
              <img src="/img/SidewaysLogo.jpg" alt="Logo" className="h-12" />
            </div>
            <h1 className="text-2xl font-semibold text-center mb-2">
              Reset Password
            </h1>
            <p className="text-gray-600 text-center text-sm">
              Enter your email address and we'll send you a new password.
            </p>
          </div>

          {/* Alert Section */}
          {alert.status && (
            <div className="mb-6">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          )}

          {/* Form Section */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Input
                type="email"
                name="email"
                label="Email address"
                value={userData.email}
                onChange={handleInputChange}
                required
                className="w-full"
                labelProps={{
                  className: "text-gray-700 font-medium",
                }}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-black"
              disabled={loading}
            >
              {loading ? <Spinner className="mx-auto" /> : "Reset Password"}
            </Button>

            <div className="text-center">
              <Link
                to="/auth/sign-in"
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                Return to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default RequestResetPassword;

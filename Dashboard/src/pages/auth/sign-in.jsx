import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Input,
  Button,
  Typography,
  Spinner,
  Alert,
} from "@material-tailwind/react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

import authApi from "@/apis/auth";
import GeneralAlert from "@/widgets/alerts/general";
import sendSentryAlert from "@/utils/sentryUtil";
import { useAuth } from "@/context/auth";

export function SignIn() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [loadData, setLoadData] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleInput = (e) => {
    setAlert({ status: false, message: "", type: "" });
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loginData = await authApi.login(formData);
      if (loginData && loginData.token) {
        login(loginData.token, loginData.userDetails);
        navigate("/dashboard/home");
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message:
            loginData.details ||
            "Unable to log you in at this time. Contact administrator",
          type: "error",
        });
      }
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message:
          "System unable to handle login attempt. Contact your administrator.",
        type: "error",
      });
    }
  };

  return (
    <section className="min-h-screen flex flex-col lg:flex-row">
      <div className="hidden lg:flex w-[65%] bg-gray-100">
        <img
          src="/img/sideways.jpg"
          className="w-full h-full object-cover"
          alt="Login background"
        />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 lg:px-16 py-8 lg:py-0 w-full lg:w-[35%]">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="flex justify-center mb-8">
              <img src="/img/SidewaysLogo.jpg" alt="Logo" className="h-12" />
            </div>
            <h1 className="text-2xl font-semibold text-center mb-2">Sign in</h1>
          </div>

          {alert.status && (
            <div className="mb-6">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-6">
            <div>
              <Input
                type="email"
                name="email"
                label="Email address"
                value={formData.email}
                onChange={handleInput}
                required
                className="w-full"
                labelProps={{
                  className: "text-gray-700 font-medium",
                }}
              />
            </div>

            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                label="Password"
                value={formData.password}
                onChange={handleInput}
                required
                className="w-full pr-10"
                labelProps={{
                  className: "text-gray-700 font-medium",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>

            <div className="flex justify-between items-center text-sm">
              <Link
                to="/auth/reset-password"
                className="text-gray-600 hover:text-gray-800"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full bg-black"
              disabled={loading}
            >
              {loading ? <Spinner className="mx-auto" /> : "Login"}
            </Button>

            {/* <div className="text-center text-sm text-gray-600">
              <Link to="/terms" className="hover:text-gray-800">Terms of use</Link>
              <span className="mx-2">·</span>
              <Link to="/privacy" className="hover:text-gray-800">Privacy policy</Link>
            </div> */}
          </form>
        </div>
      </div>
    </section>
  );
}

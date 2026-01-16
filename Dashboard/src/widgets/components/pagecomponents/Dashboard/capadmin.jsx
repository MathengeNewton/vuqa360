import React, { useEffect, useState } from "react";
import { Card, Typography } from "@material-tailwind/react";
import {
  UsersIcon,
  UserIcon,
  UserCircleIcon,
  BuildingStorefrontIcon,
} from "@heroicons/react/24/solid";
import { fetchCapAdminMetrics } from "@/apis/capAdmin";

import CompanyExpenditureGraph from "@/widgets/charts/companyExpenditureBarGraph";
import CapAdminStatisticsComponent from "@/widgets/charts/CapAdminStatisticsComponent";

export function CapAdminDashboardPage() {
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState([]);
  const [alert, setAlert] = useState({ status: false, message: "", type: "" });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const userDetails = JSON.parse(localStorage.getItem("userDetails"));
        const agencyId = userDetails?.agencyId;

        const capMetrics = await fetchCapAdminMetrics(token, agencyId);

        setMetrics([
          {
            label: "App Users",
            value: capMetrics.appUsers,
            icon: UsersIcon,
            bg: "bg-blue-50",
            color: "text-blue-700",
          },
          {
            label: "Departments",
            value: capMetrics.departments,
            icon: BuildingStorefrontIcon,
            bg: "bg-pink-50",
            color: "text-pink-700",
          },
          {
            label: "Approvers",
            value: capMetrics.approvers,
            icon: UserIcon,
            bg: "bg-purple-50",
            color: "text-purple-700",
          },
          {
            label: "Admins",
            value: capMetrics.admins,
            icon: UserCircleIcon,
            bg: "bg-teal-50",
            color: "text-teal-700",
          },
        ]);
      } catch (error) {
        setAlert({
          status: true,
          message: "Error fetching metrics data.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {alert.status && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
          {alert.message}
        </div>
      )}
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {metrics.map((m) => (
          <Card
            key={m.label}
            className={`rounded-xl border-0 shadow-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
              m.bg
            } flex items-center px-6 py-5 gap-4 bg-gradient-to-br from-white to-${
              m.bg.split("-")[1]
            }-200`}
          >
            <div className={`rounded-full p-3 bg-white shadow-md ${m.color}`}>
              <m.icon className="h-8 w-8" />
            </div>
            <div>
              <Typography
                variant="small"
                className={`uppercase font-semibold tracking-wide mb-2 text-xs ${m.color} opacity-90`}
              >
                {m.label}
              </Typography>
              <Typography
                variant="h4"
                className={`font-bold ${m.color} text-xl sm:text-2xl`}
              >
                {m.value.toLocaleString()}
              </Typography>
            </div>
          </Card>
        ))}
      </div>
      <div className="mb-6">
        <CapAdminStatisticsComponent />
      </div>
      <div className="my-2">
        <CompanyExpenditureGraph />
      </div>
    </div>
  );
}

export default CapAdminDashboardPage;

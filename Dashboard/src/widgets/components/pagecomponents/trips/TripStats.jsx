import React from "react";
import { Typography } from "@material-tailwind/react";

const TripStats = ({ stats: tripStats, className = "" }) => {
  const { stats = [] } = tripStats || {};

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 ${className}`}
    >
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`p-4 rounded-lg ${
            index === 0 ? "bg-blue-100" : "bg-gray-100"
          }`}
        >
          <Typography variant="h3" color={index === 0 ? "blue" : "gray"}>
            {stat.value}
          </Typography>
          <Typography
            variant="small"
            className="font-normal text-blue-gray-600 mt-1"
          >
            {stat.label}
          </Typography>
        </div>
      ))}
    </div>
  );
};

export default TripStats;

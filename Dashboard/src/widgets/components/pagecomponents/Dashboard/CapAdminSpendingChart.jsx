import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";

// Placeholder data for trips and spending per month
const spendingData = [
  { month: "Jan", trips: 12, cost: 4500 },
  { month: "Feb", trips: 15, cost: 5200 },
  { month: "Mar", trips: 10, cost: 4100 },
  { month: "Apr", trips: 18, cost: 6300 },
  { month: "May", trips: 14, cost: 5000 },
  { month: "Jun", trips: 16, cost: 5800 },
];

export default function CapAdminSpendingChart() {
  return (
    <Card className="p-4 mt-4 border shadow-sm">
      <CardBody>
        <Typography variant="h6" color="blue-gray" className="mb-4">
          Spending & Trips Over Time
        </Typography>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr>z
                <th className="py-2 px-4">Month</th>
                <th className="py-2 px-4">Trips</th>
                <th className="py-2 px-4">Total Cost (Ksh)</th>
              </tr>
            </thead>
            <tbody>
              {spendingData.map((d) => (
                <tr key={d.month} className="border-t">
                  <td className="py-2 px-4 font-medium">{d.month}</td>
                  <td className="py-2 px-4">{d.trips}</td>
                  <td className="py-2 px-4">{d.cost.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

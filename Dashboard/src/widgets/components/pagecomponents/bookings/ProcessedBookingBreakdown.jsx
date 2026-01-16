import React from 'react';
import {
    Card,
    CardBody,
    Typography,
    Button,
} from "@material-tailwind/react";
import * as XLSX from "xlsx";

// All booking statuses from your enum
const BOOKING_STATUSES = [
    "NEW",
    "RESERVED",
    "CONFIRMED",
    "ONBOARD",
    "COMPLETED",
    "NO_SHOW",
    "NO_BOOKING",
    "CANCELLED",
    "TOTAL"
];

export function ProcessedBookingBreakdown({ routeBreakdown = [] }) {
    if (!routeBreakdown || routeBreakdown.length === 0) {
        return (
            <Card className="bg-white shadow-sm">
                <CardBody>
                    <Typography variant="small" className="text-gray-600">
                        No processed booking data available
                    </Typography>
                </CardBody>
            </Card>
        );
    }

    // Build data rows for each route
    const data = routeBreakdown.map(route => {
        const row = {
            Route: route.route_name || route.route || 'N/A',
        };
        BOOKING_STATUSES.forEach(status => {
            // Try both lower and upper case, and summary object
            row[status] =
                route[status.toLowerCase()] ||
                route[status] ||
                route.summary?.[status.toLowerCase()] ||
                route.summary?.[status] ||
                0;
        });
        return row;
    });

    // Calculate totals for each status
    const totals = {};
    BOOKING_STATUSES.forEach(status => {
        totals[status] = data.reduce((acc, curr) => acc + (curr[status] || 0), 0);
    });

    // Export to Excel function
    const exportToExcel = () => {
        const exportData = [...data, { Route: "Total", ...totals }];
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "ProcessedBookings");
        XLSX.writeFile(workbook, "processed_bookings.xlsx");
    };

    return (
        <Card className="bg-white shadow-sm">
            <CardBody className="p-0">
                <div className="p-4 flex items-center justify-between">
                    <Typography variant="small" className="text-gray-700 font-medium">
                        Processed Booking Statistics
                    </Typography>
                    <Button size="sm" color="blue" onClick={exportToExcel}>
                        Export to Excel
                    </Button>
                </div>
                <div className="relative">
                    <div className="overflow-x-auto overflow-y-auto max-h-[30vh]">
                        <table className="min-w-full border-collapse text-sm">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-2 px-3 text-gray-600 font-medium">Route</th>
                                    {BOOKING_STATUSES.map(status => (
                                        <th key={status} className="text-right py-2 px-3 text-gray-600 font-medium">
                                            {status.replace(/_/g, " ")}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, index) => (
                                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-2 px-3 text-gray-700">{row.Route}</td>
                                        {BOOKING_STATUSES.map(status => (
                                            <td key={status} className="py-2 px-3 text-right text-gray-700">
                                                {row[status]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="sticky bottom-0 bg-gray-50 border-t border-gray-200">
                                <tr className="font-medium">
                                    <td className="py-2 px-3 text-gray-700">Total</td>
                                    {BOOKING_STATUSES.map(status => (
                                        <td key={status} className="py-2 px-3 text-right text-gray-700">
                                            {totals[status]}
                                        </td>
                                    ))}
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </CardBody>
        </Card>
    );
}

export default ProcessedBookingBreakdown;
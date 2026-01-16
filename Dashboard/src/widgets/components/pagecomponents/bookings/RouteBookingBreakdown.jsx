import React from 'react';
import {
    Card,
    CardBody,
    Typography,
} from "@material-tailwind/react";

export function RouteBookingBreakdown({ routeBreakdown = [] }) {
    // Log the received prop
    console.log('[RouteBookingBreakdown] Received prop:', routeBreakdown);
    if (!routeBreakdown || routeBreakdown.length === 0) {
        return (
            <Card className="bg-white shadow-sm">
                <CardBody>
                    <Typography variant="small" className="text-gray-600">
                        No booking data available for routes
                    </Typography>
                </CardBody>
            </Card>
        );
    }

    const data = routeBreakdown?.map(route => ({
        route:  route.route_code,
        new: route.new || 0,
        reserved: route.reserved || 0,
        confirmed: route.confirmed || 0,
        completed: route.completed || 0,
        totals: route.total || route.totals || 0, // handle both possible keys
    }));

    // Log the processed data
    console.log('[RouteBookingBreakdown] Processed data:', data);

    // Calculate totals
    const totals = data.reduce((acc, curr) => ({
        new: (acc.new || 0) + curr.new,
        reserved: (acc.reserved || 0) + curr.reserved,
        confirmed: (acc.confirmed || 0) + curr.confirmed,
        completed: (acc.completed || 0) + curr.completed,
        totals: (acc.totals || 0) + curr.totals
    }), {});

    return (
        <Card className="bg-white shadow-sm">
            <CardBody className="p-0">
                <div className="p-4">
                    <Typography variant="small" className="text-gray-700 font-medium">
                        Route Booking Statistics
                    </Typography>
                </div>
                <div className="relative">
                    <div className="overflow-x-auto overflow-y-auto max-h-[30vh]">
                        <table className="min-w-full border-collapse text-sm">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-2 px-3 text-gray-600 font-medium">Route</th>
                                    
                                    <th className="text-right py-2 px-3 text-gray-600 font-medium">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.map((row, index) => (
                                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-2 px-3 text-gray-700">{row.route}</td>                                        
                                        <td className="py-2 px-3 text-right text-gray-700">{row.totals || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200">
                        <table className="min-w-full border-collapse text-sm">
                            <tbody>
                                <tr className="font-medium">
                                    <td className="py-2 px-3 text-gray-700">Total</td>
                                    <td className="py-2 px-3 text-right text-gray-700">{totals.totals}</td>                                    
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </CardBody>
        </Card>
    );
}

export default RouteBookingBreakdown;

import React from 'react';
import {
    Card,
    CardBody,
    Typography,
} from "@material-tailwind/react";

export function BookingStatistics({ statistics }) {
    const formatNumber = (num) => {
        return new Intl.NumberFormat('en').format(num);
    };

    const stats = [
        {
            title: "Total Bookings",
            value: formatNumber(statistics?.totalBookings || 0),
            color: "blue"
        },
        {
            title: "Total Cost",
            value: `KES ${formatNumber(statistics?.totalCost || 0)}`,
            color: "green"
        },
        {
            title: "New",
            value: formatNumber(statistics?.new || 0),
            color: "purple"
        },
        {
            title: "Reserved",
            value: formatNumber(statistics?.reserved || 0),
            color: "amber"
        },
        {
            title: "On Board",
            value: formatNumber(statistics?.onboard || 0),
            color: "blue"
        },
        {
            title: "Completed",
            value: formatNumber(statistics?.completed || 0),
            color: "green"
        },
        {
            title: "No Show",
            value: formatNumber(statistics?.noShow || 0),
            color: "red"
        },
        {
            title: "No Code",
            value: formatNumber(statistics?.noCode || 0),
            color: "gray"
        }
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
                <Card key={index} className="bg-white shadow-sm hover:shadow-md transition-shadow">
                    <CardBody className="p-4">
                        <Typography variant="small" className="font-medium text-gray-600 mb-2">
                            {stat.title}
                        </Typography>
                        <Typography variant="h4" className={`font-bold text-${stat.color}-600`}>
                            {stat.value}
                        </Typography>
                    </CardBody>
                </Card>
            ))}
        </div>
    );
}

export default BookingStatistics;

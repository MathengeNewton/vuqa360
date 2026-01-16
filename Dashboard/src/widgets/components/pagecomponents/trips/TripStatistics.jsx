import React from 'react';
import {
    Card,
    CardBody,
    Typography
} from "@material-tailwind/react";

export function TripStatistics({ statistics }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES'
        }).format(amount);
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat('en').format(num);
    };

    const stats = [
        {
            title: "Total Trips",
            value: formatNumber(statistics?.totalTrips || 0),
            color: "blue"
        },
        {
            title: "Total Cost",
            value: formatCurrency(statistics?.totalRevenue || 0),
            color: "green"
        },
        {
            title: "New",
            value: formatNumber(statistics?.reservations?.new || 0),
            color: "purple"
        },
        {
            title: "Reserved",
            value: formatNumber(statistics?.reservations?.reserved || 0),
            color: "amber"
        },
        {
            title: "On Board",
            value: formatNumber(statistics?.reservations?.onboard || 0),
            color: "blue"
        },
        {
            title: "Completed",
            value: formatNumber(statistics?.reservations?.completed || 0),
            color: "green"
        },
        {
            title: "No Show",
            value: formatNumber(statistics?.reservations?.noShow || 0),
            color: "red"
        },
        {
            title: "No Code",
            value: formatNumber(statistics?.reservations?.noCode || 0),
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

export default TripStatistics;

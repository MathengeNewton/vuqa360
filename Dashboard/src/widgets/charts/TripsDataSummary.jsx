import React from 'react';
import PropTypes from 'prop-types';
import { Card, CardBody, Typography } from "@material-tailwind/react";

const TripDataSummary = ({ stats }) => {
  return (
    <Card className="mt-4">
      <CardBody>
        {stats.map((stat) => (
          <div key={stat.label} className="flex justify-between my-2">
            <Typography variant="body" className="font-semibold">
              {stat.label}
            </Typography>
            <Typography variant="body" className="font-normal">
              {stat.value}
            </Typography>
          </div>
        ))}
      </CardBody>
    </Card>
  );
};

TripDataSummary.propTypes = {
  stats: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default TripDataSummary;

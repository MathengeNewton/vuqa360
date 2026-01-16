import { Card, CardBody, Typography } from "@material-tailwind/react";

export function DispatchStatusButtons({ statusCounts }) {
  const cardColors = {
    dispatched: "bg-orange-400",
    active: "bg-green-400",
    completed: "bg-gray-400",
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Card className={`w-full sm:w-48 p-2 shadow-md ${cardColors.dispatched}`}>
        <CardBody className="p-2 text-center">
          <Typography variant="h6" className="font-semibold text-white mb-1">
            Dispatched: Awaiting Trip Start
          </Typography>
          <Typography variant="h4" className="text-white font-bold">
            {statusCounts.dispatched}
          </Typography>
        </CardBody>
      </Card>

      <Card className={`w-full sm:w-48 p-2 shadow-md ${cardColors.active}`}>
        <CardBody className="p-2 text-center">
          <Typography variant="h6" className="font-semibold text-white mb-1">
            Active: On the Move
          </Typography>
          <Typography variant="h4" className="text-white font-bold">
            {statusCounts.active}
          </Typography>
        </CardBody>
      </Card>
    </div>
  );
}

export default DispatchStatusButtons;

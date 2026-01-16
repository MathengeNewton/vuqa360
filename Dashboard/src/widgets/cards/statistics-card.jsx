import {
  Card,
  CardBody,
  CardFooter,
  Typography,
} from "@material-tailwind/react";
import PropTypes from "prop-types";

export function StatisticsCard({ title, value, footer }) {
  console.log(title, value, footer)
  return (
    <Card className="border border-blue-gray-100 shadow-sm">      
      <CardBody className="p-4 text-right">
        <Typography variant="small" className="font-normal text-blue-gray-600">
          {title}
        </Typography>
        <Typography variant="h4" color="blue-gray">
          {value}
        </Typography>
      </CardBody>
      {footer && (
        <CardFooter className="border-t border-blue-gray-50 p-4">
          <Typography className="font-normal text-blue-gray-600">
            <strong className={footer?.color}>{footer?.value}</strong>
            &nbsp;{footer?.label}
          </Typography>
        </CardFooter>
      )}
    </Card>
  );
}

StatisticsCard.defaultProps = {
  footer: null,
};

StatisticsCard.propTypes = {
  title: PropTypes.node.isRequired,
  value: PropTypes.node.isRequired,
  footer: PropTypes.shape({
    color: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  }),
};

StatisticsCard.displayName = "/src/widgets/cards/statistics-card.jsx";

export default StatisticsCard;

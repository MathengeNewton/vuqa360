import React from "react";
import PropTypes from "prop-types";
import { Typography } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const OrganisationsTable = ({ organisations, statistics }) => {
  const headers = ["name",  "Staff count", "Agency Type", "Date Created"];
  const columns = ["name", "staffcount","agency_type","date_created"]

  const renderRow = (organisation) => (
    <>
      <td>
        <Typography variant="body" color="blue-gray" className="font-semibold">
          {organisation.name}
        </Typography>
      </td>
      
      <td>
        <Typography variant="body" color="blue-gray" className="font-normal">
          {organisation.staffcount}
        </Typography>
      </td>
      <td>
        <Typography variant="body" color="blue-gray" className="font-normal">
          {organisation.agency_type}
        </Typography>
      </td>
      <td>
        <Typography variant="body" color="blue-gray" className="font-normal">
          {organisation.date_created}
        </Typography>
      </td>
    </>
  );

  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={organisations}
      renderRow={renderRow}
      statistics={statistics}
      sortableColumns={[0, 3]}
      titleColumnIndex={0}
      searchEnabled={true}
      titleClickable={true}
      titleClickableUrl="/dashboard/clients"
      settingsColumn={false}
      createEntityLink="/clients/create"
    />
  );
};

OrganisationsTable.propTypes = {
  organisations: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      staffcount: PropTypes.number,
      subagencies: PropTypes.number,
      date_created: PropTypes.string,
      agency_type: PropTypes.string,
      departments: PropTypes.number
    })
  ).isRequired,
  statistics: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
    })
  ).isRequired,
};

export default OrganisationsTable;

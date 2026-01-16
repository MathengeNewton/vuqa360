import React from "react";
import PropTypes from "prop-types";
import { Typography } from "@material-tailwind/react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
const formatDate = (dateString) => {
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  };
  
  const date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  return date.toLocaleString('en-GB', options).replace(',', '');
};

const UserTypes = ({ statistics, handleSettingsClick }) => {
  const headers = ["User Type", "Users", "Date Created"];
  const columns = ["user_type", "users", "created_at"]
  const renderRow = (user) => (
    <>
      <td>
        <Typography variant="body" color="blue-gray" className="font-semibold">
          {user.user_type}
        </Typography>
      </td>
      <td>
        <Typography variant="body" color="blue-gray" className="font-normal">
          {user.user_count}
        </Typography>
      </td>
      <td>
        <Typography variant="body" color="blue-gray" className="font-normal">
          {formatDate(user.created_at) || "-"}
        </Typography>
      </td>      
    </>
  );  

  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={[]}
      renderRow={renderRow}
      statistics={statistics}
      sortableColumns={[0, 1, 2, 3, 4, 5]}
      titleColumnIndex={0}
      searchEnabled={true}
      titleClickable={false}
      settingsColumn={false}
      handleSettingsClick={handleSettingsClick}
      createEntityLink="/usertypes/create"
    />
  );
};

UserTypes.propTypes = {
  users: PropTypes.arrayOf(
    PropTypes.shape({
        user_type: PropTypes.string.isRequired,
        user_count: PropTypes.string.isRequired,
        created_at: PropTypes.string
    })
  ).isRequired,
  statistics: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
    })
  ).isRequired,
  handleSettingsClick: PropTypes.func.isRequired
};

export default UserTypes;

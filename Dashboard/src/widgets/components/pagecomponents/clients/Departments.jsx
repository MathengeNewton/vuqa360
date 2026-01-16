import React from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const DepartmentsComponent = ({ clients }) => {
  const headers = ["name", "Staff Count", "Status", "Date Created"];
  const columns = ["name", "staffcount",'is_active',"date_created"]


  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={clients}
      sortableColumns={[0,1,2, 3]}
      titleColumnIndex={0}
      searchEnabled={true}
      settingsColumn={false}
      createEntityLink="/dashboard/capadmin/departments/create"
      titleClickable={true}
      titleClickableUrl="/dashboard/clients/:id"
    />
  );
};

export default DepartmentsComponent;

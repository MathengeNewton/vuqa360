import React from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";

const ClientsTableComponent = ({ clients }) => {
  const headers = ["name", "Agencies", "Staff", "Status", "Date Created"];
  const columns = [
    "name",
    "agencies",
    "staffcount",
    "is_active",
    "date_created",
  ];

  return (
    <ReusableTableComponent
      headers={headers}
      columns={columns}
      data={clients}
      sortableColumns={[0, 1, 2, 3]}
      titleColumnIndex={0}
      searchEnabled={true}
      titleClickable={true}
      titleClickableUrl="/dashboard/clients/:id"
      settingsColumn={false}
      createEntityLink="/dashboard/clients/create"
    />
  );
};

export default ClientsTableComponent;

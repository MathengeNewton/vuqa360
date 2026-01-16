import React from "react";
import { Card, CardHeader, CardBody, Typography } from "@material-tailwind/react";
import OrgTariffs from "@/widgets/components/pagecomponents/clients/orgTariffs";

export function CapAdminTariffsPage() {
  const userData = JSON.parse(localStorage.getItem("userDetails"))

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Tariffs
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          <OrgTariffs hideCreateButton={true} id={userData.agencyId} />
        </CardBody>
      </Card>
    </div>
  );
}

export default CapAdminTariffsPage;


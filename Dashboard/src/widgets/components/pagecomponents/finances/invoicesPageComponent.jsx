import React, { useState } from "react";
import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
} from "@material-tailwind/react";
import { UserCircleIcon, BuildingOfficeIcon } from "@heroicons/react/24/solid";

import PassengerInvoicesComponent from "@/widgets/components/pagecomponents/finances/passengerInvoicesComponent";
import CompanyInvoicesComponent from "@/widgets/components/pagecomponents/finances/companyInvoiceComponent";

function InvoicesPage() {
  const data = [
    {
      label: "Passengers",
      value: "passengers",
      icon: UserCircleIcon,
      component: <PassengerInvoicesComponent />
    },
  ];

  const [activeTab, setActiveTab] = useState("passengers");

  return (
    <Tabs value={activeTab} onChange={(val) => setActiveTab(val)} className="w-full">
      <div className="font-bold px-5 m-2">
        Rider Invoices
      </div>
      <TabsBody>
        {data.map(({ value, component }) => (
          <TabPanel key={value} value={value}>
            {component}
          </TabPanel>
        ))}
      </TabsBody>
    </Tabs>
  );
}

export default InvoicesPage;

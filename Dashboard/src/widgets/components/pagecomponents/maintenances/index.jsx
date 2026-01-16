import React, { useState } from "react";
import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
} from "@material-tailwind/react";
import VehicleComponent from "@/widgets/components/pagecomponents/maintenances/Vehicles";
import Routes from "@/widgets/components/pagecomponents/maintenances/Routes";
import Drivers from "@/widgets/components/pagecomponents/maintenances/Drivers"
function MaintenancesPage() {
  const [activeTab, setActiveTab] = useState("vehicles");

  const data = [
    {
      label: "Vehicles",
      value: "vehicles",
      component: <VehicleComponent />,
    },{
      label: "Drivers",
      value: "drivers",
      component: <Drivers />
    },{
      label: "Routes",
      value: "routes",
      component: <Routes />
    }
  ];

  return (
    <Tabs value={activeTab} className="w-full">
      <div className="w-full md:w-1/2 lg:w-1/3">
        <TabsHeader
          className="rounded-none border-b border-blue-gray-50 bg-transparent p-0"
          indicatorProps={{
            className:
              "bg-transparent border-b-2 border-gray-900 shadow-none rounded-none",
          }}
        >
          {data.map(({ label, value }) => (
            <Tab
              key={value}
              value={value}
              onClick={() => setActiveTab(value)}
              className={activeTab === value ? "text-gray-900" : ""}
            >
              {label}
            </Tab>
          ))}
        </TabsHeader>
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

export default MaintenancesPage;

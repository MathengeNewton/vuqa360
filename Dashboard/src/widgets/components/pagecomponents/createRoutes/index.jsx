import React, { useState } from "react";
import {
  Tabs,
  TabsHeader,
  TabsBody,
  Tab,
  TabPanel,
} from "@material-tailwind/react";
import { fetchUserTypes } from "@/apis/dash";
import UserTypes from "@/widgets/components/pagecomponents/maintenances/Usertypes";
import Charges from "@/widgets/components/pagecomponents/maintenances/Charges";
import MapComponent from "@/widgets/components/pagecomponents/maintenances/MapComponent";
import RouteForm from "@/widgets/components/pagecomponents/maintenances/RouteForm";

function MaintenancesPage() {
  const [activeTab, setActiveTab] = useState("user types");
  const [loading, setLoading] = useState(false);
  const [userTypes, setUserTypes] = useState([]);
  const [error, setError] = useState(null);

  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [distance, setDistance] = useState('');

  const submitRoute = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/submitRoute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ start, end, distance }),
      });
      if (response.ok) {
        console.log('Route submitted successfully');
      } else {
        console.error('Failed to submit route');
      }
    } catch (error) {
      console.error('Error submitting route:', error);
    }
  };

  const data = [
    {
      label: "User Types",
      value: "user types",
      component: <UserTypes userTypes={userTypes} />,
    },
    {
      label: "Charges",
      value: "charges",
      component: <Charges />,
    },
    {
      label: "Routes",
      value: "routes",
      component: (
        <>
          <MapComponent setStart={setStart} setEnd={setEnd} setDistance={setDistance} />
          <RouteForm start={start} end={end} distance={distance} submitRoute={submitRoute} />
        </>
      ),
    },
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

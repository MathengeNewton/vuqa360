import React, { useState, useEffect } from 'react';
import { Card, CardBody, Tabs, TabsHeader, Tab, Typography, Button } from "@material-tailwind/react";
import { HomeIcon, AdjustmentsVerticalIcon, Cog6ToothIcon, UserGroupIcon, PlusIcon } from "@heroicons/react/24/solid";
import GeneralInformation from '@/widgets/segments/GeneralProfileInfo';
import SecuritySettings from '@/widgets/segments/SecuritySettings';
import ActivityLogs from '@/widgets/segments/UseractivityLogs';
import { fetchUserDetails } from "@/apis/dash";
import { useParams } from 'react-router-dom';
import  { resetPassword } from "@/apis/profile";

function RolesPermissions({ userDetails }) {
  // roles: string, sys_roles: [{id, name}]
  const rolesList = [];
  if (userDetails.roles) rolesList.push({ name: userDetails.roles, type: "Primary" });
  if (Array.isArray(userDetails.sys_roles)) {
    userDetails.sys_roles.forEach(role => {
      if (role && role.name) rolesList.push({ name: role.name, type: "Additional" });
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Typography variant="h6" color="blue-gray">
          Roles & Permissions
        </Typography>
        <Button variant="outlined" size="sm" className="flex items-center gap-2">
          <PlusIcon className="h-4 w-4" /> Manage Roles
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rolesList.length === 0 && (
          <Card className="p-4">
            <Typography>No roles assigned.</Typography>
          </Card>
        )}
        {rolesList.map((role, idx) => (
          <Card key={idx} className="p-4 border border-blue-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Typography variant="h6" color="blue-gray">{role.name}</Typography>
                <Typography variant="small" className="text-blue-gray-500">
                  {role.type} Role
                </Typography>
              </div>
              <Button variant="text" size="sm">
                View Permissions
              </Button>
            </div>
          </Card>
        ))}
        <Card className="p-4 flex items-center justify-center border-dashed border-2 border-blue-gray-100">
          <Button variant="text" size="sm" className="flex flex-col items-center">
            <PlusIcon className="h-6 w-6 mb-1" />
            Create New Role
          </Button>
        </Card>
      </div>
    </div>
  );
}

export function UserProfile() {
  const [activeTab, setActiveTab] = useState("general");
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  const { id } = useParams();

  const handleTabChange = (value) => {
    setActiveTab(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ status: false, message: '', type: '' });
    const token = localStorage.getItem('token');
    const result = await resetPassword(token, id || null);
    if (result) {
      setAlert({ status: true, message: 'Password reset successful', type: 'success' });
      setLoading(false);
    } else {
      setAlert({ status: true, message: 'Password reset failed', type: 'error' });
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchUserDetails(id);
        setUserDetails(response.data);
      } catch (error) {
        console.error('Error fetching user details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Card className="mx-3 mt-16 mb-6 lg:mx-4 border border-blue-gray-100">
        <CardBody className="p-4">
          <div className="mb-10 flex items-center justify-between flex-wrap gap-6">
            <div className="flex items-center gap-6">              
              <div>
                <Typography variant="h5" color="blue-gray" className="mb-1">
                  {userDetails.username || '---' }
                </Typography>
                <Typography
                  variant="small"
                  className="font-normal text-blue-gray-600"
                >
                  {userDetails.roles || '---'}
                </Typography>
              </div>
            </div>
            <div className="w-full md:w-96">
              <Tabs value={activeTab}>
                <TabsHeader>
                  <Tab value="general" onClick={() => handleTabChange("general")}>
                    <HomeIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    General
                  </Tab>
                  <Tab value="settings" onClick={() => handleTabChange("settings")}>
                    <Cog6ToothIcon className="-mt-0.5 mr-2 inline-block h-5 w-5" />
                    Settings
                  </Tab>
                  
                  <Tab value="logs" onClick={() => handleTabChange("logs")}>
                    <AdjustmentsVerticalIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    Logs
                  </Tab>
                  <Tab value="roles" onClick={() => handleTabChange("roles")}>
                    <UserGroupIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    Roles & Permissions
                  </Tab>
                </TabsHeader>
              </Tabs>
            </div>
          </div>

          {activeTab === "general" && (
            <GeneralInformation userDetails={userDetails} />
          )}

          {activeTab === "settings" && (
            <SecuritySettings 
              onSubmit={handleSubmit}
              loading={loading}
              alert={alert}
              setAlert={setAlert}
            />
          )}

          {activeTab === "logs" && (
            <ActivityLogs />
          )}

          {activeTab === "roles" && (
            <RolesPermissions userDetails={userDetails} />
          )}

        </CardBody>
      </Card>
    </>
  );
}

export default UserProfile;
import React, { useState } from 'react';
import {
  Card,
  Button,
  Typography,
  Spinner,
} from "@material-tailwind/react";
import GeneralAlert from '@/widgets/alerts/general';
import { activateDeactivateUser } from "@/apis/dash";

export function ActivateDeactivate({userData}) {
    console.log("userData: ",userData)
  const [loading, setLoading] = useState(false);
  const [orgData, setOrgData] = useState({ ...userData });
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const token = localStorage.getItem('token');
  const [isActivated, setIsActivated] = useState(userData?.status === 'ACTIVE');


  const handleToggleActivation = async () => {
    try {
      const updateOrganisation = await activateDeactivateUser(token, userData.id);
      if (updateOrganisation) {
        setLoading(false);
        setAlert({
          status: true,
          message: 'User updated successfully.',
          type: "success"
        });
        setIsActivated(!isActivated);
      } else {
        setLoading(false);
        setAlert({
          status: true,
          message: 'Failed to update User.',
          type: "error"
        });
      }

    } catch (error) {
      setLoading(false);
      setAlert({
        status: true,
        message: error.response?.data?.message || 'System currently unable to handle your request. Contact Admin.',
        type: "error"
      });
    }
  };

  return (
    <Card color="transparent" shadow={false}>
     
        { alert.status ? (
              <div className="w-1/2 m-6 ">
                <GeneralAlert props={{ ...alert, setAlert }} />
              </div>
            ) : null}
            <div className="m-4">
              <Typography variant="body1" color="blue-gray" className="mb-6">
                User currently {isActivated ? 'Active' : 'Inactive'}. This means no services can be accessed by this account<br />Please make sure to review the {userData.roles} details before making any changes.
              </Typography>
              { loading ? (
                <Button>
                  <Spinner />
                </Button>
              ) : (
                <Button color={isActivated ? "red" : "green"} onClick={()=>handleToggleActivation()}>
                  {isActivated ? "Deactivate User" : "Activate User"}
                </Button>
              )}
            </div>
    </Card>
  );
}

export default ActivateDeactivate;

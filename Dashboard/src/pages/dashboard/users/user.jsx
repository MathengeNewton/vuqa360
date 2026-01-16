import React, { useState, useEffect } from 'react';
import { Card, CardBody, Tabs, TabsHeader, Tab, Typography, Alert, Spinner, Button } from "@material-tailwind/react";
import { HomeIcon, AdjustmentsVerticalIcon, Cog6ToothIcon, ArrowLeftIcon, LockClosedIcon, PlusIcon } from "@heroicons/react/24/solid";
import GeneralInformation from '@/widgets/segments/GeneralProfileInfo';
import SecuritySettings from '@/widgets/segments/SecuritySettings';
import ActivateDeactivate from '@/widgets/segments/ActivateDeactivate';
import ActivityLogs from '@/widgets/segments/UseractivityLogs';
import { fetchUserData, userDeassignAgency, userAssignAgency }  from "@/apis/maintenances";
import { fetchLeanOrganisations } from "@/apis/clients";
import { fetchRoles, assignRoles, removeRole }  from "@/apis/roles";
import { useParams, useNavigate } from 'react-router-dom';
import  { resetPassword } from "@/apis/profile";
import { Dialog, DialogHeader, DialogBody, DialogFooter } from "@material-tailwind/react";
const token = localStorage.getItem('token');
function RolesPermissions({ userDetails }) {
  const [open, setOpen] = useState(false);
  const [allRoles, setAllRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");
  const [assignSuccess, setAssignSuccess] = useState("");
  const [removeDialog, setRemoveDialog] = useState(false);
  const [roleToRemove, setRoleToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");
  const [removeSuccess, setRemoveSuccess] = useState("");
  const [removingAgencyId, setRemovingAgencyId] = useState(null);

  // Agency assignment modal state
  const [openAgencyModal, setOpenAgencyModal] = useState(false);
  const [allAgencies, setAllAgencies] = useState([]);
  const [selectedAgency, setSelectedAgency] = useState("");
  const [loadingAgencies, setLoadingAgencies] = useState(false);
  const [assigningAgency, setAssigningAgency] = useState(false);
  const [assignAgencyError, setAssignAgencyError] = useState("");
  const [assignAgencySuccess, setAssignAgencySuccess] = useState("");

  const handleOpenAgencyModal = async () => {
    setOpenAgencyModal(true);
    setLoadingAgencies(true);
    setAssignAgencyError("");
    setAssignAgencySuccess("");
    try {
      const agencies = await fetchLeanOrganisations(token);
      if (Array.isArray(agencies?.data)) {
        const cleanedAgencies = agencies?.data?.map(a => ({ id: a.id, name: a.name }));
        setAllAgencies(cleanedAgencies);
      } else {
        console.warn('Agencies data is not an array:', agencies);
        setAllAgencies([]);
      }
    } catch (e) {
      setAllAgencies([]);
    }
    setLoadingAgencies(false);
  };

  const handleCloseAgencyModal = () => {
    setOpenAgencyModal(false);
    setSelectedAgency("");
    setAssignAgencyError("");
    setAssignAgencySuccess("");
  };

  const handleSelectAgency = (e) => {
    setSelectedAgency(e.target.value);
  };

  const handleAssignAgency = async () => {
    setAssigningAgency(true);
    setAssignAgencyError("");
    setAssignAgencySuccess("");
    try {
      await userAssignAgency(token, { userId: userDetails.id, agencyId: selectedAgency });
      setAssignAgencySuccess("Agency assigned successfully!");
      setTimeout(() => {
        handleCloseAgencyModal();
        window.location.reload();
      }, 1000);
    } catch (err) {
      setAssignAgencyError("Failed to assign agency.");
    }
    setAssigningAgency(false);
  };

  // Collect user's current roles
  const userRoleNames = [];
  if (userDetails.roles) userRoleNames.push(userDetails.roles);
  if (Array.isArray(userDetails.sys_roles)) {
    userDetails.sys_roles.forEach(role => {
      if (role && role.name) userRoleNames.push(role.name);
    });
  }

  // Open modal and fetch all roles
  const handleOpen = async () => {
    setOpen(true);
    setLoadingRoles(true);
    setAssignError("");
    setAssignSuccess("");
    try {
      const roles = await fetchRoles(token);
      // Filter out roles the user already has
      const filtered = roles.filter(r => !userRoleNames.includes(r.name));
      setAllRoles(filtered);
    } catch (e) {
      setAllRoles([]);
    }
    setLoadingRoles(false);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRole("");
    setAssignError("");
    setAssignSuccess("");
  };

  const handleSelectRole = (e) => {
    setSelectedRole(e.target.value);
  };

  const handleAssignRole = async () => {
    setAssigning(true);
    setAssignError("");
    setAssignSuccess("");
    try {
      const roleObj = allRoles.find(r => r.name === selectedRole);
      if (!roleObj) {
        setAssignError("Invalid role selected.");
        setAssigning(false);
        return;
      }
      await assignRoles(token, userDetails.id, roleObj.id);
      setAssignSuccess("Role assigned successfully!");
      setTimeout(() => {
        handleClose();
        window.location.reload();
      }, 1000);
    } catch (err) {
      setAssignError("Failed to assign role.");
    }
    setAssigning(false);
  };

  // Remove role logic
  const handleRemoveRole = (role) => {
    setRoleToRemove(role);
    setRemoveDialog(true);
    setRemoveError("");
    setRemoveSuccess("");
  };

  const handleConfirmRemove = async () => {
    setRemoving(true);
    setRemoveError("");
    setRemoveSuccess("");
    try {
      await removeRole(token, userDetails.id, roleToRemove.id);
      setRemoveSuccess("Role removed successfully!");
      setTimeout(() => {
        setRemoveDialog(false);
        setRoleToRemove(null);
        window.location.reload();
      }, 1000);
    } catch (err) {
      setRemoveError("Failed to remove role.");
    }
    setRemoving(false);
  };

  const handleCancelRemove = () => {
    setRemoveDialog(false);
    setRoleToRemove(null);
    setRemoveError("");
    setRemoveSuccess("");
  };

  const handleRemoveAgency = async (agency) => {
    setRemovingAgencyId(agency.id);
    try {
      await userDeassignAgency(token, { userId: userDetails.id, agencyId: agency.id });
      // Optionally show a success message here
      window.location.reload();
    } catch (err) {
      // Optionally show an error message here
      setRemovingAgencyId(null);
    }
  };

  const rolesList = [];
  if (userDetails.roles) rolesList.push({ name: userDetails.roles, type: "Primary" });
  if (Array.isArray(userDetails.sys_roles)) {
    userDetails.sys_roles.forEach(role => {
      if (role && role.name) rolesList.push({ ...role, name: role.name, type: "Additional" });
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <Typography variant="h6" color="blue-gray">
          Roles & Permissions
        </Typography>
        <Button variant="outlined" size="sm" className="flex items-center gap-2" onClick={handleOpen}>
          <PlusIcon className="h-4 w-4" /> Configure New Role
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
              {role.type === "Additional" && (
                <Button
                  variant="outlined"
                  color="red"
                  size="sm"
                  onClick={() => handleRemoveRole(role)}
                  disabled={removing}
                >
                  Remove
                </Button>
              )}
            </div>
          </Card>
        ))}        
      </div>

      {/* Assign Role Dialog */}
      <Dialog open={open} handler={handleClose}>
        <DialogHeader>Configure New Role</DialogHeader>
        <DialogBody>
          {loadingRoles ? (
            <Spinner color="blue" />
          ) : (
            <>
              {assignError && <Alert color="red" className="mb-2">{assignError}</Alert>}
              {assignSuccess && <Alert color="green" className="mb-2">{assignSuccess}</Alert>}
              {allRoles.length === 0 ? (
                <Typography>No available roles to assign.</Typography>
              ) : (
                <select
                  className="w-full border rounded p-2"
                  value={selectedRole}
                  onChange={handleSelectRole}
                  disabled={assigning}
                >
                  <option value="">Select a role</option>
                  {allRoles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </select>
              )}
            </>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={handleClose}
            className="mr-2"
            disabled={assigning}
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            color="blue"
            onClick={handleAssignRole}
            disabled={!selectedRole || assigning}
          >
            {assigning ? <Spinner color="white" size="sm" /> : "Assign Role"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Remove Role Confirmation Dialog */}
      <Dialog open={removeDialog} handler={handleCancelRemove}>
        <DialogHeader>Remove Role</DialogHeader>
        <DialogBody>
          {removeError && <Alert color="red" className="mb-2">{removeError}</Alert>}
          {removeSuccess && <Alert color="green" className="mb-2">{removeSuccess}</Alert>}
          {!removeSuccess && (
            <Typography>
              Are you sure you want to remove the role <b>{roleToRemove?.name}</b> from this user?
            </Typography>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={handleCancelRemove}
            className="mr-2"
            disabled={removing}
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            color="blue"
            onClick={handleConfirmRemove}
            disabled={removing || !!removeSuccess}
          >
            {removing ? <Spinner color="white" size="sm" /> : "Confirm Remove"}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* --- Agencies Section --- */}
      <hr className="my-8" />
      <div className="flex items-center justify-between mb-4">
        <Typography variant="h6" color="blue-gray">
          Agencies Assigned
        </Typography>
        <Button variant="outlined" size="sm" className="flex items-center gap-2" onClick={handleOpenAgencyModal}>
          <PlusIcon className="h-4 w-4" /> Add Agency
        </Button>
      </div>
      {Array.isArray(userDetails.assignedAgencies) && userDetails.assignedAgencies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {userDetails.assignedAgencies.map(agency => (
            <Card key={agency.id} className="p-2 border border-blue-gray-100 flex flex-col justify-between h-24">
              <Typography variant="h6" color="blue-gray" className="truncate">{agency.name}</Typography>
              <Button
                variant="outlined"
                color="red"
                size="sm"
                className="mt-2"
                onClick={() => handleRemoveAgency(agency)}
                disabled={removingAgencyId === agency.id}
              >
                {removingAgencyId === agency.id ? <Spinner color="red" size="sm" /> : "Remove"}
              </Button>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-4">
          <Typography>No agencies assigned.</Typography>
        </Card>
      )}
      {/* Assign Agency Dialog */}
      <Dialog open={openAgencyModal} handler={handleCloseAgencyModal}>
        <DialogHeader>Add Agency</DialogHeader>
        <DialogBody>
          {loadingAgencies ? (
            <Spinner color="blue" />
          ) : (
            <>
              {assignAgencyError && <Alert color="red" className="mb-2">{assignAgencyError}</Alert>}
              {assignAgencySuccess && <Alert color="green" className="mb-2">{assignAgencySuccess}</Alert>}
              {allAgencies.length === 0 ? (
                <Typography>No available agencies to assign.</Typography>
              ) : (
                <select
                  className="w-full border rounded p-2"
                  value={selectedAgency}
                  onChange={handleSelectAgency}
                  disabled={assigningAgency}
                >
                  <option value="">Select an agency</option>
                  {Array.isArray(allAgencies) ? allAgencies.map(agency => (
                    <option key={agency.id} value={agency.id}>{agency.name}</option>
                  )) : null}
                </select>
              )}
            </>
          )}
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={handleCloseAgencyModal}
            className="mr-2"
            disabled={assigningAgency}
          >
            Cancel
          </Button>
          <Button
            variant="gradient"
            color="blue"
            onClick={handleAssignAgency}
            disabled={!selectedAgency || assigningAgency}
          >
            {assigningAgency ? <Spinner color="white" size="sm" /> : "Assign Agency"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export function UserPage() {

  const [activeTab, setActiveTab] = useState("general");
  const [userDetails, setUserDetails] = useState({});  
  const { id } = useParams();
  const navigate = useNavigate();
  const handleTabChange = (value) => {
    setActiveTab(value);
  };
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAlert({ status: false, message: '', type: '' });
    
    const result = await resetPassword(token, id || null);
    if (result) {
      setAlert({ status: true, message: 'Password reset successful', type: 'success' });
      setLoading(false);
    } else {
      setAlert({ status: true, message: 'Password reset failed', type: 'error' });
      setLoading(false);
    }
  };

  const handleRedirectBack = () => {
    navigate(-1);
  }

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        const  token = localStorage.getItem('token');
        const response = await fetchUserData(token, id);
        setUserDetails(response);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching user details:', error);
        setAlert({
          status:true,
          message: error.message || 'Failed to fetch user details.'
        });
        setLoading(false);
      } 
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner size="large" color="blue" />
      </div>
    );
  }

  return (
    <>
      <Card className="mx-3 mt-16 mb-6 lg:mx-4 border border-blue-gray-100">
        <CardBody className="p-4">
          <div className="mb-10 flex justify-between">
            <div className="w-1/3">              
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
            <div className="w-2/3">
              <Tabs value={activeTab}>
                <TabsHeader>
                  <Tab value="back" onClick={() => handleRedirectBack()} className="mx-2">
                    <ArrowLeftIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    Back
                  </Tab>
                  <Tab value="general" onClick={() => handleTabChange("general")}  className="mx-2">
                    <HomeIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    General
                  </Tab>
                  <Tab value="settings" onClick={() => handleTabChange("settings")}  className="mx-2">
                    <LockClosedIcon className="-mt-0.5 mr-2 inline-block h-5 w-5" />
                    Security
                  </Tab>
                  <Tab value="logs" onClick={() => handleTabChange("logs")}  className="mx-2">
                    <AdjustmentsVerticalIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    Logs
                  </Tab>
                  <Tab value="roles" onClick={() => handleTabChange("roles")} className="mx-2">
                    <Cog6ToothIcon className="-mt-1 mr-2 inline-block h-5 w-5" />
                    Configurations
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
                user_id={id}
                onSubmit={handleSubmit}
                loading={loading}
                alert={alert}
                setAlert={setAlert} 
            />
          )}

          {activeTab === "logs" && (
            <ActivityLogs logs ={userDetails.userLogs} />
          )}

          {activeTab === "roles" && (
            <RolesPermissions userDetails={userDetails} />
          )}

        </CardBody>
      </Card>
    </>
  );
}

export default UserPage;
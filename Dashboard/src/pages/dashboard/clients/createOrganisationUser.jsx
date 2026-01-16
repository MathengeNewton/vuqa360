import React, { useState } from "react";
import { Card, CardHeader, CardBody, Typography, Spinner } from "@material-tailwind/react";
import CreateCAPUserFormComponent from "@/widgets/components/pagecomponents/clients/createOrgUser";
import { createOrgUserFunc } from "@/apis/clients";
import GeneralAlert from '@/widgets/alerts/general';
import { useNavigate, useParams } from 'react-router-dom';

export function CreateOrgUser() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
    });

    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ status: false, message: '' });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSelectChange = (name, value) => {
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ status: false, message: '' });
        const token = localStorage.getItem('token');
        try {
            const createUser = await createOrgUserFunc(token, {...formData, agencyId:id});
            if(createUser){
                setLoading(false);
                navigate(-1)
            }else{
                setLoading(false);
                setAlert({
                    status: true,
                    message: 'Failed to create user.',
                    type: 'error',
                });
            }
            
        } catch (error) {
            setLoading(false);
            setAlert({
                status: true,
                message: error.response?.data?.message || 'Failed to create user.',
                type: 'error',
            });
        }
    };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6 flex justify-between">
            <Typography variant="h6" color="white">
                Add User
            </Typography>
            <div className="flex items-center">
                <button onClick={() => navigate(-1)} className="text-white underline">
                    Back
                </button>
            </div>
        </CardHeader>

        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">        
          { alert.status ? (
            <div className="w-1/2 mx-auto">
              <GeneralAlert props={{ ...alert, setAlert }} />
            </div>
          ) : null }
            <CreateCAPUserFormComponent
              formData={formData}
              loading={loading}
              handleInputChange={handleInputChange}
              handleSelectChange={handleSelectChange}
              handleSubmit={handleSubmit}
              createEntityLink={`/dashboard/clients/create-user/${id}`}

            />
        </CardBody>
      </Card>
    </div>
  );
}

export default CreateOrgUser;

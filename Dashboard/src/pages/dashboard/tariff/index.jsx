import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardBody, Typography, Spinner } from "@material-tailwind/react";
import UpdateChargeFormComponent from '@/widgets/components/pagecomponents/finances/updateChargeFormComponent';
import GeneralAlert from '@/widgets/alerts/general';
import  { fetchChargeChartData }  from "@/apis/maintenances";
import  { fetchTariffData, updateTariffFunc, deleteTariffFunc } from "@/apis/clients";
import { useNavigate, useParams } from 'react-router-dom';

export function ClientTariffPageComponent() {
    const { id } = useParams();
    const [data, setData] = useState({
        vehicle_capacity: '',
        charge_per_km: '',
        chart_id:''
    });
    const [charges, setCharges] = useState([]);

    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ status: false, message: '',type: '',});  

    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setData({ ...data, [name]: value });
    };

    const handleSelectChange = (name, value) => {
      setData({ ...data, [name]: value });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ status: false, message: '',type: ''  });
        const token = localStorage.getItem('token');
        try {
            const createCharge = await updateTariffFunc(token, {
                    id : id,
                    vehicle_capacity: data.vehicle_capacity,
                    charge_per_km: data.charge_per_km,
                    chart_id: data.chart_id
                });
            if(createCharge){
              setLoading(false);
              setAlert({
                status: true,
                message: 'Tariff Updated.',
                type: 'success' 
            });
            }else{
              setLoading(false);
              setAlert({
                  status: true,
                  message: 'Failed to update Tariff.',
                  type: 'error' 
              });
            }
        } catch (error) {
            setLoading(false);
            setAlert({
                status: true,
                message: error.response?.data?.message || 'Failed to create Tariff.',
                type: 'error' 
            });
        }
    };
    const handleDelete = async (e) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem('token');
        try {
            const deleteTariff = await deleteTariffFunc(token, id );
            if(deleteTariff){
              setLoading(false);
              navigate(-1);
            }else{
              setLoading(false);
              setAlert({
                  status: true,
                  message: 'Failed to delete Tariff.',
                  type: 'error' 
              });
            }
        } catch (error) {
            setLoading(false);
            setAlert({
                status: true,
                message: error.response?.data?.message || 'Failed to create Tariff.',
                type: 'error' 
            });
        }
    };

    useEffect(() => {
      const fetchCharges = async () => {
        try {
            setLoading(true);
          const token = localStorage.getItem('token');
          const data = await fetchChargeChartData(token);   
          setCharges(data.charges);
        } catch (error) {
          sendSentryAlert(error);
          setAlert({ status: true, message: 'Error fetching charges.', type: 'error' });
        } finally {
          setLoading(false);
        }
      };
      const fetchTariff = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const data = await fetchTariffData(token, id);   
            setData(data);
        } catch (error) {
          sendSentryAlert(error);
          setAlert({ status: true, message: 'Error fetching charges.', type: 'error' });
        } finally {
          setLoading(false);
        }
      };
  
      fetchCharges();
      fetchTariff();
    }, [])

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="flex justify-between mb-8 p-6">
          <Typography variant="h6" color="white">
                Update Tariff
            </Typography>
            <div className="flex items-center">
                <button onClick={() => navigate(-1)} className="text-white underline">
                    Back
                </button>
            </div>
        </CardHeader>
        <CardBody className="p-5">
            { alert.status ? (
              <div className="w-1/2 mx-auto">
                <GeneralAlert props={{ ...alert, setAlert }} />
              </div>
            ) : null }
            {loading ? (
              <Typography>
                <Spinner />
              </Typography>
            ) : (
                <UpdateChargeFormComponent
                formData={data }
                loading={loading}
                charges={charges || []}
                handleInputChange={handleInputChange}
                handleDelete={handleDelete}
                handleSelectChange={handleSelectChange}
                handleSubmit={handleSubmit}
            />  
            )}

                    
          
        </CardBody>
      </Card>
    </div>
  );
}

export default ClientTariffPageComponent;

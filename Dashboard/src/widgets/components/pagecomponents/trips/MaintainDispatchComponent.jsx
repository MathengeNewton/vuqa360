import React, { useState } from 'react';
import GeneralAlert from '@/widgets/alerts/general';
import { updateTripDispatchFunc } from "@/apis/trips";
import sendSentryAlert from "@/utils/sentryUtil";

const Card = ({ children, className, ...props }) => <div className={`bg-white rounded-lg shadow ${className}`} {...props}>{children}</div>;
const Input = ({ label, ...props }) => (
    <div>
        <label className="text-sm font-medium text-gray-500">{label}</label>
        <input {...props} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
    </div>
);
const Button = ({ children, className, ...props }) => <button className={`px-4 py-2 rounded-md font-semibold text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-50 ${className}`} {...props}>{children}</button>;
const Typography = ({ children, variant, color, className, ...props }) => {
    const Tag = variant === 'h5' ? 'h5' : 'p';
    return <Tag className={`${color ? `text-${color}-500` : ''} ${className}`} {...props}>{children}</Tag>;
};
const List = ({ children, ...props }) => <ul {...props} className="list-disc pl-5">{children}</ul>;
const ListItem = ({ children, ...props }) => <li {...props}>{children}</li>;
const Spinner = (props) => <div {...props} className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>;
const Dialog = ({ open, children }) => open ? <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"><div className="bg-white p-4 rounded-lg">{children}</div></div> : null;
const DialogHeader = ({ children }) => <h3 className="text-lg font-bold">{children}</h3>;
const DialogBody = ({ children }) => <div className="py-4 border-t border-b">{children}</div>;
const DialogFooter = ({ children }) => <div className="flex justify-end gap-2 pt-4">{children}</div>;

export function MaintainDispatchComponent({ dispatch }) {
  console.log("[Dispatc Details:]", dispatch);
  const [loading, setLoading] = useState(false);
  const [dispatchData, setDispatchData] = useState(dispatch);
  const [alert, setAlert] = useState({ status: false, message: '', type: '' });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [originalDistance, setOriginalDistance] = useState(dispatch.trackedDistance);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDispatchData({ ...dispatchData, [name]: value });
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setShowConfirmModal(false);
    setLoading(true);
    setAlert({ status: false, message: '', type: '' });

    const token = localStorage.getItem('token');
    try {
      const request_object = {
        starting_millage:dispatchData.starting_millage,
        ending_millage:dispatchData.ending_millage,
        dispatch_code:dispatchData.dispatch_code,
        id: dispatchData.id,
        trackedDistance: parseFloat(dispatchData.trackedDistance)
      };
      
      const updatedDispatch = await updateTripDispatchFunc(token, request_object);

      setLoading(false);
      setAlert({
        status: true,
        message: updatedDispatch
          ? 'Dispatch updated successfully.'
          : 'Failed to update Dispatch.',
        type: updatedDispatch ? 'success' : 'error',
      });
    
    } catch (error) {
      setLoading(false);
      sendSentryAlert(error);
      setAlert({
        status: true,
        message: error.response?.data?.message || 'System error. Contact Admin.',
        type: 'error',
      });
    }
  };
  const handleCancel = () => {
    setShowConfirmModal(false);
  };

   const handleSubmit = (e) => {
    e.preventDefault();
    if (parseFloat(dispatchData.trackedDistance) !== parseFloat(originalDistance)) {
      setShowConfirmModal(true);
    } else {
      handleConfirm();
    }
  };

  return (
    <>
      <Card color="transparent" shadow={false} className="p-6">
        {alert.status && (
          <div className="mb-4">
            <GeneralAlert props={{ ...alert, setAlert }} />
          </div>
        )}
        <Typography variant="h5" color="blue-gray" className="mb-6">
          Update Dispatch Details
        </Typography>
        <form onSubmit={handleSubmit} className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2">
              Dispatch Code
            </Typography>
            <Input
              size="md"
              name="dispatch_code"
              value={dispatchData.dispatch_code || ''}
              onChange={handleChange}
              placeholder="Enter Dispatch Code"
            />
          </div>
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2">
              Route
            </Typography>
            <Input
              size="md"
              name="route"
              value={dispatchData.route?.name || 'N/A'}
              disabled
            />
          </div>
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2">
              Trip Distance Tracked (km)
            </Typography>
            <Input
              size="md"
              name="trackedDistance"
              type="number"
              step="0.01"
              value={dispatchData.trackedDistance || 0}
              onChange={handleChange}
              placeholder="Trip Distance Tracked"
            />
          </div>
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2">
              Cost per KM
            </Typography>
            <Input
              size="md"
              name="cost_per_km"
              type="number"
              value={dispatchData.cost_per_km || ''}
              disabled
            />
          </div>
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2">
              Total Trip Cost
            </Typography>
            <Input
              size="md"
              name="total_trip_cost"
              value={dispatchData.total_trip_cost || ''}
              disabled
            />
          </div>
           {/* Stages */}
          <div className="col-span-full">
            <Typography variant="body2" color="blue-gray">
              Stages
            </Typography>
            <List>
              {dispatchData.route?.stages?.length ? (
                dispatchData.route?.stages.map((stage, index) => (
                  <ListItem key={index}>
                    <Typography variant="body1" color="blue-gray">
                      {`${index + 1}. ${stage.stageName}`}
                    </Typography>
                  </ListItem>
                ))
              ) : (
                <Typography variant="body1" color="red">
                  No stages available.
                </Typography>
              )}
            </List>
          </div>
          <div className="col-span-full"></div>
          <div className="col-span-1">
            <Button type="submit" fullWidth size="md" disabled={loading}>
              {loading ? <Spinner /> : 'Update Dispatch'}
            </Button>
          </div>
        </form>
      </Card>

      <Dialog open={showConfirmModal} handler={handleCancel} size="sm">
        <DialogHeader>Confirm Action</DialogHeader>
        <DialogBody divider>
          <Typography color="blue-gray">
            Updating the trip distance will trigger trip cost recalculation. Are you sure you want to continue with this action?
          </Typography>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="red"
            onClick={handleCancel}
            className="mr-1 bg-transparent text-red-500"
          >
            <span>Cancel</span>
          </Button>
          <Button variant="gradient" color="green" onClick={handleConfirm} className="bg-green-500 hover:bg-green-600">
            <span>Continue</span>
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}

export default MaintainDispatchComponent;


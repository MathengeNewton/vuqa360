import React, { useState } from "react";
import { ReusableTableComponent } from "@/widgets/components/reusableComponents/tables/reusableTableComponent";
import GeneralAlert from "@/widgets/alerts/general";
const BookingsDetailsComponent = ({ dispatch }) => {  
    const [alert, setAlert] = useState({ status: false, message: '', type: '' });

 

    const headers = [  "Passenger Name", "Client", "Trip Date", "Status","Session","Stage"];
    const columns = [ "username", "account", "tripDate", "status","session", "stage"];

   

    return (
        <>      
            { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
            <ReusableTableComponent
                headers={headers}
                columns={columns}
                data={dispatch.bookings || []}
                sortableColumns={[0, 1, 2, ]}
                titleColumnIndex={0}
                searchEnabled={true}
                titleClickable={true}        
                titleClickableUrl="/dashboard/bookings/:id"
                settingsColumn={false}
                hideCreateButton = {true}
            />
        </>
    );
};


export default BookingsDetailsComponent;

import React, { useState, useEffect } from "react";
import {DispatchTableComponent} from "@/widgets/components/reusableComponents/tables/dispatchTableComponent";
import { useParams } from 'react-router-dom';

export const TripPassengerPoolComponent = ({ pool, drivers, vehicles}) => {
    const headers = ["Passenger Name", "Passenger Email", "Date" ];
    const columns = ["passengerName","passengerEmail", "tripDate"];
    const { id } = useParams();

    return (
        <>
            { alert.status && <GeneralAlert props={{ ...alert, setAlert }} /> }
            <DispatchTableComponent
                headers={headers}
                columns={columns}
                data={pool || []}
                sortableColumns={[0,1,2,3,4,5,6,7,8]}
                titleColumnIndex={0}
                searchEnabled={true}
                titleClickable={false}
                settingsColumn={true}
                hideCreateButton={true}
                drivers={drivers}
                vehicles={vehicles}
                id={id}
            />
        </>
    );
};

export default TripPassengerPoolComponent;

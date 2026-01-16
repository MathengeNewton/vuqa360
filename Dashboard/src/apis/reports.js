// apis/auth.js
import axios from 'axios';
import sendSentryAlert from "@/utils/sentryUtil";
const API_URL = import.meta.env.VITE_API_URL;

export async function fetchTripReportsData(token, filters = {}){
    try {
        const { startDate, endDate, clientId, routeId, session, routeType } = filters;
        
        const response = await axios.post(`${API_URL}/reports/trips`, {
            startDate,
            endDate,
            client_id: clientId,
            route_id: routeId,
            session,
            route_type: routeType
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        if(response.status === 200) {
            return response.data;
        } else {
            return false;
        }
    } catch (error) {
        sendSentryAlert(error.message);
        return false;
    }
}
export async function fetchRouteBookingsReportsData(token, filters = {}) {
    try {
        const response = await axios.post(`${API_URL}/reports/route-bookings`, {
            ...filters
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        if (response.status === 200) {
            return {
                success: true,
                data: response.data.data || [],
                routeBreakdown: response.data.routeBreakdown || [],
                statistics: response.data.statistics || {},
               
            };
        } else {
            return {
                success: false,
                data: [],
                routeBreakdown: [],
                statistics: {},
               
            };
        }
    } catch (error) {
        sendSentryAlert(error.message);
        return {
            success: false,
            data: [],
            routeBreakdown: [],
            statistics: {},
          
        };
    }
}

export async function fetchPassengerReportsData(token, filters = {}) {
    try {
        const response = await axios.post(`${API_URL}/reports/passenger-spending`, {
            ...filters
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        if (response.status === 200) {
            return {
                success: true,
                data: response.data.data || [],
                routeBreakdown: response.data.routeBreakdown || [],
                statistics: response.data.statistics || {},
            };
        } else {
            return {
                success: false,
                data: [],
                routeBreakdown: [],
                statistics: {},
            };
        }
    } catch (error) {
        sendSentryAlert(error.message);
        return {
            success: false,
            data: [],
            routeBreakdown: [],
            statistics: {},
        };
    }
}

export async function fetchDriverReportsData(token, filters = {}) {
    try {
            console.log("token",token)

        const response = await axios.post(`${API_URL}/reports/driver-trips`, {
            ...filters
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        if (response.status === 200) {
            return {
                success: true,
                data: response.data.data || [],
                routeBreakdown: response.data.routeBreakdown || [],
                statistics: response.data.statistics || {},
            };
        } else {
            return {
                success: false,
                data: [],
                routeBreakdown: [],
                statistics: {},
            };
        }
    } catch (error) {
        sendSentryAlert(error.message);
        return {
            success: false,
            data: [],
            routeBreakdown: [],
            statistics: {},
        };
    }
}



// apis/roles.js
import axios from "axios";
import sendSentryAlert from "@/utils/sentryUtil";
const API_URL = import.meta.env.VITE_API_URL;

export async function fetchRoles(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/roles`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

//assign roles
export async function assignRoles(token, userId, roleId) {
  try {
    const response = await axios.post(`${API_URL}/dash/roles/assign`, {
      userId,
      roleId
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

//removeRole
export async function removeRole(token, userId, roleId) {
  try {
    const response = await axios.post(`${API_URL}/dash/roles/remove`, {
      userId,
      roleId
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

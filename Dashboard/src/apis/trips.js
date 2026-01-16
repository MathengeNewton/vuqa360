// apis/auth.js
import axios from "axios";
import sendSentryAlert from "@/utils/sentryUtil";
const API_URL = import.meta.env.VITE_API_URL;

export async function fetchTrips(token, filters = {}) {
  try {
    const { startDate, endDate, clientId, routeId, session, routeType } =
      filters;

    const response = await axios.get(`${API_URL}/dash/trips`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        startDate,
        endDate,
        clientId,
        routeId,
        session,
        routeType,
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

export async function fetchTripBookings(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/${id}/bookings`, {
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

export async function processTrip(token, data) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/process-trip`,
      { ...data },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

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

export async function fetchTripRoute(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/${id}/route`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      console.log("Response: ", response.data);
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchTripDetails(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/${id}`, {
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

export async function createTripFunc(token, tripData) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/create`,
      { ...tripData },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 201) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchTripDispatch(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/${id}/dispatch`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchLiveDispatchData(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/live/track-dispatch`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchActiveDispatch(token, filters) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/dispatch`,
      { ...filters },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchOtherDispatch(token, page) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/other-dispatch`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: { page },
    });

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchUnassignedBookings(token, id) {
  try {
    const response = await axios.get(
      `${API_URL}/dash/trips/${id}/passenger-pool`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchAllUnassignedBookings(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/all/unassigned`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 200) {
      return response.data || [];
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchUnassignedResources(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/resources`, {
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

export async function createTripDispatchFunc(token, id, payload) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/dispatch/${id}`,
      { ...payload },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function breakDispatchFunction(token, payload) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/break/`,
      { payload: payload },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return {
        status: true,
        res: response.data.details,
      };
    } else {
      return {
        status: false,
        res: response.data.details || "Unable to proecess request",
      };
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return {
      status: false,
      res: error.message,
    };
  }
}

export async function confrmDispatches(token, payload) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/confirm-dispatch`,
      [...payload],
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 201) {
      return {
        status: true,
        res: `${response.data?.details} Unprocessed Dispatch ${response.data?.unconfirmedDispatches?.length}`,
      };
    } else {
      return {
        status: false,
        res: `${response.data?.details}`,
      };
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function recoverDispatch(token, id) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/recover`,
      { id },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return {
        status: true,
        res: `Dispatch recovered`,
      };
    } else {
      return {
        status: false,
        res: `${response.data?.details}`,
      };
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function fetchDispatch(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/trips/dispatch/${id}`, {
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

export async function updateTripDispatchFunc(token, payload) {
  try {
    console.log("payloadpayloadpayload", payload);
    const response = await axios.post(
      `${API_URL}/dash/trips/update-dispatch`,
      { ...payload },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function cancelTripFunction(token, id) {
  try {
    console.log(id);
    const response = await axios.post(
      `${API_URL}/dash/trips/dispatch/suspend`,
      { dispatchId: id },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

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

export async function resendNotifications(token, id) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/resend-notifications`,
      { dispatchId: id },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return true;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function triggerTripCreation(token, filters) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/trips/run-trips`,
      { ...filters },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      console.log("Response: ", response.data);
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

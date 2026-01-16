// apis/auth.js
import axios from "axios";
import sendSentryAlert from "@/utils/sentryUtil";
const API_URL = import.meta.env.VITE_API_URL;

export async function fetchAllInvoicesFunc(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/invoices`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.status === 200) {
      return response.data.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return false;
  }
}

export async function generateInvoicesFunc(token, payload) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/invoices/generate`,
      { ...payload },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        validateStatus: () => true,
      }
    );

    if (response.status === 204) {
      return {
        response: false,
        message: "No Invoiced Trip(s) Found for this Period",
        status: 204,
      };
    }

    if (response.status === 200 && response.data.success) {
      return {
        response: true,
        message: response.data.message,
        status: 200,
      };
    } else {
      return {
        response: false,
        message: response?.data?.message || "Failed to generate invoice.",
        status: response.status,
      };
    }
  } catch (error) {
    sendSentryAlert(error.message);
    return {
      response: false,
      message: error.message,
    };
  }
}

export async function fetchInvoiceFunc(token, id) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/invoices`,
      { id: id },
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

export async function editTaxiBookingRecord(token, data) {
  try {
    const response = await axios.put(
      `${API_URL}/dash/taxi-bookings`,
      { ...data },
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

export async function createBookingRecord(token, data) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/bookings/place`,
      { ...data },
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

export async function filterPassengerByName(token, name) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/passengers/search`,
      { name: name },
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

export async function fetchookingResorcesApiFunc(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/bookings/resources`, {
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

//fetchInvoiceDetails
export async function fetchInvoiceDetails(token, id) {
  try {
    const response = await axios.get(`${API_URL}/dash/invoices/${id}`, {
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

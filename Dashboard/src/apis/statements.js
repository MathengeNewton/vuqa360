// apis/statements.js
import axios from "axios";
import sendSentryAlert from "@/utils/sentryUtil";
const API_URL = import.meta.env.VITE_API_URL;

export async function fetchAllStatementsFunc(token) {
  try {
    const response = await axios.get(`${API_URL}/dash/statements`, {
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

export async function generateStatementFunc(token, payload) {
  try {
    const response = await axios.post(
      `${API_URL}/dash/statements/generate`,
      { ...payload },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (response.status === 200 && response.data.success) {
      return {
        response: true,
        message: response.data.message,
      };
    } else {
      return {
        response: false,
        message: response.data.message,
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

export async function deleteStatementFunc(token, statementId) {
  try {
    const payload = { id: [statementId] };

    const response = await axios.post(
      `${API_URL}/dash/invoices/delete`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (response.status === 200 || response.data?.success) {
      return {
        success: true,
        response: true,
        message: response.data?.message || "Statement deleted successfully",
        status: response.status,
      };
    }

    return {
      success: false,
      response: false,
      message:
        response.data?.message ||
        "Failed to delete statement. Please try again.",
      status: response.status,
    };
  } catch (error) {
    sendSentryAlert(error.message);
    return {
      success: false,
      response: false,
      message: error.response?.data?.message || error.message,
      status: error.response?.status,
    };
  }
}

export async function updateStatementStatusFunc(token, statementId, status) {
  try {
    const payload = {
      id: statementId,
      status: status,
    };

    const response = await axios.post(
      `${API_URL}/dash/invoices/update-status`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (response.status === 200) {
      return {
        response: true,
        message: response.data?.message || "Status updated successfully",
        status: response.status,
      };
    }

    return {
      response: false,
      message:
        response.data?.message || "Failed to update status. Please try again.",
      status: response.status,
    };
  } catch (error) {
    sendSentryAlert(error.message);
    return {
      response: false,
      message: error.response?.data?.message || error.message,
      status: error.response?.status,
    };
  }
}

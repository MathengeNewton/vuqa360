import axios from "axios";
import sendSentryAlert from "@/utils/sentryUtil";

const API_URL = import.meta.env.VITE_API_URL;

export async function fetchCapAdminMetrics(token, agencyId, params = {}) {
  try {
    const response = await axios.get(`${API_URL}/dash/capadmin/metrics`, {
      params: { agencyId, ...params },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error);
    return false;
  }
}

export async function fetchCapAdminAnalytics(
  token,
  agencyId,
  startDate,
  endDate
) {
  try {
    const response = await axios.get(`${API_URL}/dash/capadmin/analytics`, {
      params: { agencyId, startDate, endDate },
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error);
    return false;
  }
}

export async function fetchCapAdminReviews(
  token,
  { agencyId, startDate, endDate }
) {
  try {
    const params = {};
    if (agencyId) params.agencyId = agencyId;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    const response = await axios.get(`${API_URL}/dash/capadmin/reviews`, {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });
    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error);
    return false;
  }
}

export async function fetchTripMetrics(token, agencyId) {
  try {
    const response = await axios.get(`${API_URL}/dash/capadmin/trip-metrics`, {
      params: { agencyId },
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error);
    return false;
  }
}

export async function fetchRevenueByMonth(token, agencyId, year) {
  try {
    const response = await axios.get(
      `${API_URL}/dash/capadmin/revenue-by-month`,
      {
        params: { agencyId, year },
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.status === 200) {
      return response.data;
    } else {
      return false;
    }
  } catch (error) {
    sendSentryAlert(error);
    return false;
  }
}

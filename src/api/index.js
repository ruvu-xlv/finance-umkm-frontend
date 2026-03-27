import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  login: (data) => api.post("/login", data),
  me: () => api.get("/me"),
  logout: () => api.post("/logout"),
};

// Loan API
export const loanAPI = {
  myLoans: (params = {}) => api.get("/umkm/my-loans", { params }),
  createLoan: (data) => api.post("/umkm/loan-applications", data),
};

// Payment API
export const paymentAPI = {
  getSchedules: (params = {}) => api.get("/umkm/payment-schedules", { params }),
  getLoanSchedules: (loanId, params = {}) =>
    api.get(`/umkm/loans/${loanId}/payment-schedules`, { params }),
  getHistory: (params = {}) => api.get("/umkm/payment-history", { params }),
  getSummary: (loanId) => api.get(`/umkm/loans/${loanId}/payment-summary`),
  makePayment: (loanId, data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.post(`/umkm/loans/${loanId}/pay`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export default api;

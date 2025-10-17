import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

// Donor APIs
export const donorAPI = {
  getAll: () => api.get("/donors"),
  getById: (id) => api.get(`/donors/${id}`),
  create: (data) => api.post("/donors", data),
  update: (id, data) => api.put(`/donors/${id}`, data),
  delete: (id) => api.delete(`/donors/${id}`),
};

// Donation APIs
export const donationAPI = {
  getAll: () => api.get("/donations"),
  create: (data) => api.post("/donations", data),
  delete: (id) => api.delete(`/donations/${id}`),
};

// Reports API
export const reportsAPI = {
  getSummary: () => api.get("/reports"),
};

export default api;

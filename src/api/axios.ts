import axios from "axios";

// Use environment variable, fallback to production URL
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "https://skadi-backend-production.up.railway.app";

//const API_BASE_URL = "http://localhost:8080";
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("skadi_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("skadi_token");
      localStorage.removeItem("skadi_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

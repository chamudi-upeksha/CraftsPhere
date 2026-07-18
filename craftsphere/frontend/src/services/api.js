import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor to inject bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("craftsphere_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response Interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized (401), we can optionally clear credentials
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("craftsphere_token");
      localStorage.removeItem("craftsphere_user");
      // We don't force redirect here to let AuthContext handle the state transition gracefully
    }
    return Promise.reject(error);
  },
);

export default api;

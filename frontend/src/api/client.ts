import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
const baseURL =
  rawBaseUrl || (import.meta.env.DEV ? "http://localhost:5000/api" : "");

if (!baseURL && import.meta.env.PROD) {
  console.error(
    "VITE_API_BASE_URL is not configured. Set it in your deployment environment variables."
  );
}

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("supplyflow_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("supplyflow_token");
      localStorage.removeItem("supplyflow_user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
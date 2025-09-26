import axios from "axios";

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send cookies to backend
  timeout: 15000
});

// (Optional) interceptors for auth/error handling could go here.

import axios from 'axios';

// Change this to your machine's local IP when testing on a physical device
// e.g. 'http://192.168.1.10:5000/api'
// For iOS Simulator: 'http://localhost:5000/api' works fine
const BASE_URL = 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Unwrap error messages for cleaner error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

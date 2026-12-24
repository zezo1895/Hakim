// src/config/api.js
// Single source for the backend API base URL across the frontend.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

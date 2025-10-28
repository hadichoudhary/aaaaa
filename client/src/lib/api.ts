import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Create axios instance with default config
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add auth token to requests
api.interceptors.request.use((config: any) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const auth = {
  signup: (data: { email: string; password: string; username: string; name?: string }) =>
    api.post("/api/auth/signup", data),
  login: (data: { email: string; password: string }) =>
    api.post("/api/auth/login", data),
  me: () => api.get("/api/auth/me"),
};

// Billing APIs
export const billing = {
  getPlans: () => api.get("/api/billing/plans"),
  createSubscriptionCheckout: (planId: string) =>
    api.post("/api/billing/subscription/checkout", { planId }),
  verifySubscription: (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    planId: string;
  }) => api.post("/api/billing/subscription/verify", data),
};

// Credits APIs
export const credits = {
  getBalance: () => api.get("/api/credits"),
  purchaseCredits: (data: { credits: number; amount: number }) =>
    api.post("/api/credits/purchase", data),
  verifyPurchase: (data: {
    purchaseId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => api.post("/api/credits/verify", data),
};

// Workflow APIs
export const workflows = {
  getAll: () => api.get("/api/workflows"),
  getById: (id: string) => api.get(`/api/workflows/${id}`),
  create: (data: any) => api.post("/api/workflows", data),
  update: (id: string, data: any) => api.patch(`/api/workflows/${id}`, data),
  delete: (id: string) => api.delete(`/api/workflows/${id}`),
  run: (id: string) => api.post(`/api/workflows/${id}/run`),
  getRuns: (id: string) => api.get(`/api/workflows/${id}/runs`),
};

// Logs APIs
export const logs = {
  getAll: () => api.get("/api/logs"),
};

// Connectors APIs
export const connectors = {
  getAll: () => api.get("/api/connectors"),
  create: (data: any) => api.post("/api/connectors", data),
  delete: (id: string) => api.delete(`/api/connectors/${id}`),
};

import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const departmentAPI = {
  list: () => api.get("/departments"),
  create: (data) => api.post("/departments", data),
  delete: (id) => api.delete(`/departments/${id}`),
};

export const classroomAPI = {
  list: (params) => api.get("/classrooms", { params }),
  create: (data) => api.post("/classrooms", data),
  delete: (id) => api.delete(`/classrooms/${id}`),
  update: (id, data) => api.patch(`/classrooms/${id}`, data),
};

export const eventAPI = {
  create: (data) => api.post("/create-event", data),
  join: (eventCode) => api.post("/join-event", { eventCode }),
  getStatus: (eventCode) => api.get(`/event-status?eventCode=${eventCode}`),
  markAttendance: (eventCode, action) => 
    api.post("/mark-attendance", { eventCode, action }),
  getDashboard: (eventCode) => api.get(`/event-dashboard/${eventCode}`),
  updateClassStatus: (eventCode, classId, status) => 
    api.patch(`/event-class-status/${eventCode}/class/${classId}`, { status }),
};

export default api;

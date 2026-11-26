
import axiosClient from "./axiosClient";

const meterReadingApi = {
  getAll: (params = {}) =>
    axiosClient.get("/meter-readings", { params }),

  getById: (id) =>
    axiosClient.get(`/meter-readings/${id}`),

  getOptions: (params = {}) =>
    axiosClient.get("/meter-readings/options", { params }),

  create: (data) =>
    axiosClient.post("/meter-readings", data),

  update: (id, data) =>
    axiosClient.put(`/meter-readings/${id}`, data),

  bulkSave: (data) =>
    axiosClient.post("/meter-readings/bulk", data),
};

export default meterReadingApi;


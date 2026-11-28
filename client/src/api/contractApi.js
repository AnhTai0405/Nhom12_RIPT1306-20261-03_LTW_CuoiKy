
import axiosClient from "./axiosClient";

const contractApi = {
  getAll: (params = {}) =>
    axiosClient.get("/contracts", { params }),

  getById: (id) =>
    axiosClient.get(`/contracts/${id}`),

  getOptions: () =>
    axiosClient.get("/contracts/options"),

  create: (data) =>
    axiosClient.post("/contracts", data),

  update: (id, data) =>
    axiosClient.put(`/contracts/${id}`, data),
};

export default contractApi;

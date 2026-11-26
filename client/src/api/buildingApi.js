import axiosClient from "./axiosClient";

const buildingApi = {
  getAll: (config) => axiosClient.get("/buildings", config),

  getById: (id, config) => axiosClient.get(`/buildings/${id}`, config),

  create: (data) => axiosClient.post("/buildings", data),

  update: (id, data) => axiosClient.put(`/buildings/${id}`, data),

  remove: (id) => axiosClient.delete(`/buildings/${id}`),
};

export default buildingApi;
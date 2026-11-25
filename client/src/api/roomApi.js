import axiosClient from "./axiosClient";

const roomApi = {
  getAll: (params = {}, config = {}) =>
    axiosClient.get("/rooms", { ...config, params }),

  getById: (id, config = {}) => axiosClient.get(`/rooms/${id}`, config),

  create: (data) => axiosClient.post("/rooms", data),

  update: (id, data) => axiosClient.put(`/rooms/${id}`, data),

  remove: (id) => axiosClient.delete(`/rooms/${id}`),
};

export default roomApi;
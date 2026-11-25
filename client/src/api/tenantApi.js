
import axiosClient from "./axiosClient";

const tenantApi = {
  getAll: () => axiosClient.get("/tenants"),

  getById: (id) => axiosClient.get(`/tenants/${id}`),
};

export default tenantApi;

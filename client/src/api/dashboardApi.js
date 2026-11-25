import axiosClient from "./axiosClient";

const dashboardApi = {
  getOwnerStats: (params = {}, config = {}) =>
    axiosClient.get("/dashboard/owner", { ...config, params }),
};

export default dashboardApi;
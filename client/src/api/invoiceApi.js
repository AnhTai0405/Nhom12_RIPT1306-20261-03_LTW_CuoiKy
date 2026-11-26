
import axiosClient from "./axiosClient";

const invoiceApi = {
  getAll: (params = {}) =>
    axiosClient.get("/invoices", { params }),

  getById: (id) =>
    axiosClient.get(`/invoices/${id}`),

  getOptions: (params = {}) =>
    axiosClient.get("/invoices/options", { params }),

  create: (data) =>
    axiosClient.post("/invoices", data),

  markAsPaid: (id) =>
    axiosClient.put(`/invoices/${id}`, {
      status: "paid",
    }),
};

export default invoiceApi;


import axiosClient from "./axiosClient";
import { normalizeInvoice } from "../utils/invoice";

const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== ""
    )
  );

const tenantApi = {
  getAll: () => axiosClient.get("/tenants"),

  getById: (id) =>
    axiosClient.get(`/tenants/${id}`),
};

export const getTenantDashboard = async (
  { signal } = {}
) =>
  (
    await axiosClient.get("/dashboard/tenant", {
      signal,
    })
  ).data;

export const getTenantRoom = async (
  { signal } = {}
) =>
  (
    await axiosClient.get("/tenant/room", {
      signal,
    })
  ).data;

export const getTenantContract = async (
  { signal } = {}
) =>
  (
    await axiosClient.get("/tenant/contract", {
      signal,
    })
  ).data;

export const getTenantProfile = async (
  { signal } = {}
) =>
  (
    await axiosClient.get("/tenant/profile", {
      signal,
    })
  ).data;

export const updateTenantProfile = async (payload) =>
  (
    await axiosClient.put(
      "/tenant/profile",
      payload
    )
  ).data;

export const getTenantInvoices = async (
  params = {},
  { signal } = {}
) => {
  const { data: body } = await axiosClient.get(
    "/tenant/invoices",
    {
      params: cleanParams(params),
      signal,
    }
  );

  return {
    ...body,
    data: (body.data || []).map(normalizeInvoice),
    meta: body.meta ?? body.pagination,
  };
};

export const getTenantInvoiceById = async (
  id,
  { signal } = {}
) => {
  const { data: body } = await axiosClient.get(
    `/tenant/invoices/${id}`,
    { signal }
  );

  return {
    ...body,
    data: normalizeInvoice(body.data),
  };
};

export default tenantApi;

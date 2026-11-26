import axiosClient from './axiosClient';
import { normalizeInvoice } from '../utils/invoice';
import { mockInvoiceById, mockInvoiceList } from '../mocks/tenantInvoices';

// Đặt VITE_TENANT_INVOICE_MOCK=true trong client/.env để dùng dữ liệu mẫu khi A chưa xong API
const USE_MOCK = import.meta.env.VITE_TENANT_INVOICE_MOCK === 'true';

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

// Mỗi hàm trả về body: { success, data }
export const getTenantDashboard = async ({ signal } = {}) =>
  (await axiosClient.get('/dashboard/tenant', { signal })).data;

export const getTenantRoom = async ({ signal } = {}) =>
  (await axiosClient.get('/tenant/room', { signal })).data;

export const getTenantContract = async ({ signal } = {}) =>
  (await axiosClient.get('/tenant/contract', { signal })).data;

export const getTenantProfile = async ({ signal } = {}) =>
  (await axiosClient.get('/tenant/profile', { signal })).data;

export const updateTenantProfile = async (payload) =>
  (await axiosClient.put('/tenant/profile', payload)).data;

// Trả về { data: [...], meta } với mỗi hóa đơn đã chuẩn hóa
export const getTenantInvoices = async (params = {}, { signal } = {}) => {
  const body = USE_MOCK
    ? mockInvoiceList(params)
    : (await axiosClient.get('/tenant/invoices', { params: cleanParams(params), signal })).data;
  return { ...body, data: body.data.map(normalizeInvoice) };
};

export const getTenantInvoiceById = async (id, { signal } = {}) => {
  const body = USE_MOCK
    ? mockInvoiceById(id)
    : (await axiosClient.get(`/tenant/invoices/${id}`, { signal })).data;
  return { ...body, data: normalizeInvoice(body.data) };
};
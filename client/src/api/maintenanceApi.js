import axiosClient from './axiosClient';

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));

// Gửi multipart/form-data. KHÔNG tự đặt Content-Type để trình duyệt thêm boundary.
export const createMaintenanceRequest = async ({ title, description, priority, files = [] }) => {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  formData.append('priority', priority);
  files.forEach((file) => formData.append('images', file)); // tên trường phải là "images"

  const { data } = await axiosClient.post('/maintenance', formData);
  return data;
};

// Người thuê
export const getMyMaintenance = async (params = {}, { signal } = {}) =>
  (await axiosClient.get('/tenant/maintenance', { params: cleanParams(params), signal })).data;

export const cancelMaintenance = async (id) =>
  (await axiosClient.delete(`/maintenance/${id}`)).data;

// Chủ trọ
export const getOwnerMaintenance = async (params = {}, { signal } = {}) =>
  (await axiosClient.get('/maintenance', { params: cleanParams(params), signal })).data;

export const updateMaintenanceStatus = async (id, payload) =>
  (await axiosClient.patch(`/maintenance/${id}/status`, payload)).data;
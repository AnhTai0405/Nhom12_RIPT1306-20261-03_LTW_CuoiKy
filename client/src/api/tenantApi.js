import axiosClient from './axiosClient';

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
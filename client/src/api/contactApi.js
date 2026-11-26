import axiosClient from './axiosClient';

// Trả về body: { success, message, data }
export const createContact = async (payload) => {
  const { data } = await axiosClient.post('/contacts', payload);
  return data;
};
export const getOwnerContacts = async (params = {}, options = {}) => {
  const query = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== '')
  );
  const { data } = await axiosClient.get('/contacts', { params: query, signal: options.signal });
  return data;
};

export const updateContactStatus = async (id, status) => {
  const { data } = await axiosClient.patch(`/contacts/${id}/status`, { status });
  return data;
};

export const deleteContact = async (id) => {
  const { data } = await axiosClient.delete(`/contacts/${id}`);
  return data;
};
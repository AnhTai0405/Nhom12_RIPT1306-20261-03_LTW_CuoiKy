import axiosClient from './axiosClient';

// Trả về body: { success, message, data }
export const createContact = async (payload) => {
  const { data } = await axiosClient.post('/contacts', payload);
  return data;
};
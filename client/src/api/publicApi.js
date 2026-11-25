import axiosClient from './axiosClient';

// Bỏ các tham số rỗng để URL gọn: ?page=1&limit=9 thay vì ?q=&minPrice=
const removeEmpty = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );

// Trả về body: { success, data, meta }
export const getPublicRooms = async (params = {}, options = {}) => {
  const { data } = await axiosClient.get('/public/rooms', {
    params: removeEmpty(params),
    signal: options.signal,
  });
  return data;
};
export const getPublicRoomById = async (id, options = {}) => {
  const { data } = await axiosClient.get(`/public/rooms/${id}`, {
    signal: options.signal,
  });
  return data;
};
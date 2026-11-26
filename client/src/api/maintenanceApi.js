import axiosClient from './axiosClient';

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
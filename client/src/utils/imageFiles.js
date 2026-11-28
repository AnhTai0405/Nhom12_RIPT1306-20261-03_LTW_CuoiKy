export const IMAGE_RULES = {
  maxFiles: 3,
  maxSizeMB: 5,
  accept: ['image/jpeg', 'image/png', 'image/webp'],
};

export const getFileKey = (file) => `${file.name}-${file.size}-${file.lastModified}`;

// Trả { accepted, errors }: file hợp lệ được nhận, file sai bị loại kèm lý do
export const filterNewImages = (currentFiles, incomingFiles) => {
  const accepted = [];
  const errors = [];
  const knownKeys = new Set(currentFiles.map(getFileKey));
  const maxBytes = IMAGE_RULES.maxSizeMB * 1024 * 1024;

  incomingFiles.forEach((file) => {
    if (!IMAGE_RULES.accept.includes(file.type)) {
      errors.push(`"${file.name}" không phải ảnh JPEG, PNG hoặc WebP`);
    } else if (file.size > maxBytes) {
      errors.push(`"${file.name}" vượt quá ${IMAGE_RULES.maxSizeMB} MB`);
    } else if (knownKeys.has(getFileKey(file))) {
      errors.push(`"${file.name}" đã được chọn`);
    } else if (currentFiles.length + accepted.length >= IMAGE_RULES.maxFiles) {
      errors.push(`Chỉ được chọn tối đa ${IMAGE_RULES.maxFiles} ảnh`);
    } else {
      accepted.push(file);
      knownKeys.add(getFileKey(file));
    }
  });

  return { accepted, errors: [...new Set(errors)] };
};
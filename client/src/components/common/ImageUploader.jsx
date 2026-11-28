import { useEffect, useRef, useState } from 'react';
import { IMAGE_RULES, filterNewImages, getFileKey } from '../../utils/imageFiles';
import './ImageUploader.css';

// files: mảng File do component cha giữ trong state; onChange(nextFiles) để cập nhật
const ImageUploader = ({
  id = 'image-uploader',
  label = 'Ảnh đính kèm',
  files,
  onChange,
  disabled = false,
  uploading = false,
}) => {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const next = files.map((file) => ({
      key: getFileKey(file),
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    setPreviews(next);
    // Cleanup: thu hồi URL tạm khi bỏ ảnh, đổi danh sách hoặc component bị gỡ
    return () => next.forEach((item) => URL.revokeObjectURL(item.url));
  }, [files]);

  const handleSelect = (event) => {
    const { accepted, errors: newErrors } = filterNewImages(files, Array.from(event.target.files));
    setErrors(newErrors);
    if (accepted.length > 0) onChange([...files, ...accepted]);
    inputRef.current.value = ''; // cho phép chọn lại đúng file vừa bỏ
  };

  const handleRemove = (key) => {
    setErrors([]);
    onChange(files.filter((file) => getFileKey(file) !== key));
  };

  const full = files.length >= IMAGE_RULES.maxFiles;

  return (
    <div className="image-uploader">
      <p id={`${id}-label`} className="image-uploader__label">
        {label} ({files.length}/{IMAGE_RULES.maxFiles})
      </p>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_RULES.accept.join(',')}
        multiple
        hidden
        onChange={handleSelect}
      />
      <button
        type="button"
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-hint`}
        disabled={disabled || uploading || full}
        onClick={() => inputRef.current.click()}
      >
        Chọn ảnh
      </button>
      <small id={`${id}-hint`}>
        JPEG, PNG hoặc WebP, tối đa {IMAGE_RULES.maxFiles} ảnh, mỗi ảnh {IMAGE_RULES.maxSizeMB} MB
      </small>

      {errors.length > 0 && (
        <ul className="image-uploader__errors" role="alert">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {uploading && <p role="status">Đang tải ảnh lên...</p>}

      {previews.length > 0 && (
        <ul className="image-uploader__list">
          {previews.map((item) => (
            <li key={item.key}>
              <img src={item.url} alt={`Ảnh xem trước: ${item.name}`} />
              <button
                type="button"
                aria-label={`Bỏ ảnh ${item.name}`}
                disabled={disabled || uploading}
                onClick={() => handleRemove(item.key)}
              >
                Bỏ ảnh
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ImageUploader;
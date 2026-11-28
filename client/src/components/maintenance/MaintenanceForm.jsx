import { useState } from 'react';
import { createMaintenanceRequest } from '../../api/maintenanceApi';
import { PRIORITY_OPTIONS } from '../../utils/maintenance';
import ImageUploader from '../common/ImageUploader';
import './maintenance.css';

const INITIAL_VALUES = { title: '', description: '', priority: 'medium' };

const validate = ({ title, description }) => {
  const errors = {};
  const cleanTitle = title.trim();
  const cleanDescription = description.trim();
  if (cleanTitle.length < 5 || cleanTitle.length > 100) {
    errors.title = 'Tiêu đề phải từ 5 đến 100 ký tự';
  }
  if (cleanDescription.length < 10 || cleanDescription.length > 1000) {
    errors.description = 'Mô tả phải từ 10 đến 1000 ký tự';
  }
  return errors;
};

const MaintenanceForm = ({ onCreated }) => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [feedback, setFeedback] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setStatus('idle');
    setFeedback('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus('submitting');
    setFeedback('');
    try {
      const body = await createMaintenanceRequest({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
        files,
      });
      setValues(INITIAL_VALUES);
      setFiles([]);
      setErrors({});
      setStatus('success');
      setFeedback(body.message || 'Đã gửi yêu cầu sửa chữa');
      onCreated?.();
    } catch (err) {
      const data = err.response?.data;
      if (Array.isArray(data?.errors)) {
        setErrors(Object.fromEntries(data.errors.map(({ field, message }) => [field, message])));
      }
      setStatus('error');
      setFeedback(data?.message || 'Không gửi được yêu cầu. Vui lòng thử lại.');
    }
  };

  const submitting = status === 'submitting';

  return (
    <form className="mt-form" onSubmit={handleSubmit} noValidate>
      <h2>Gửi yêu cầu sửa chữa</h2>

      <div className="mt-form__field">
        <label htmlFor="mt-title">Tiêu đề</label>
        <input
          id="mt-title"
          name="title"
          type="text"
          maxLength={100}
          value={values.title}
          onChange={handleChange}
          disabled={submitting}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'mt-title-error' : undefined}
        />
        {errors.title && (
          <p id="mt-title-error" className="mt-form__error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="mt-form__field">
        <label htmlFor="mt-description">Mô tả sự cố</label>
        <textarea
          id="mt-description"
          name="description"
          rows={4}
          maxLength={1000}
          value={values.description}
          onChange={handleChange}
          disabled={submitting}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'mt-description-error' : undefined}
        />
        <small>{values.description.length}/1000</small>
        {errors.description && (
          <p id="mt-description-error" className="mt-form__error" role="alert">
            {errors.description}
          </p>
        )}
      </div>

      <div className="mt-form__field">
        <label htmlFor="mt-priority">Mức ưu tiên</label>
        <select
          id="mt-priority"
          name="priority"
          value={values.priority}
          onChange={handleChange}
          disabled={submitting}
        >
          {PRIORITY_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-form__field">
        <ImageUploader
          id="mt-images"
          files={files}
          onChange={setFiles}
          disabled={submitting}
          uploading={submitting}
        />
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
      </button>

      {status === 'success' && (
        <p className="mt-form__success" role="status">
          {feedback}
        </p>
      )}
      {status === 'error' && (
        <p className="mt-form__error" role="alert">
          {feedback}
        </p>
      )}
    </form>
  );
};

export default MaintenanceForm;
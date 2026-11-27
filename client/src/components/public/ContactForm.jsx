import { useState } from 'react';
import { createContact } from '../../api/contactApi';
import { CONTACT_LIMITS, validateContact } from '../../utils/contactValidation';
import './ContactForm.css';

const INITIAL_VALUES = { name: '', phone: '', message: '' };

const ContactForm = ({ roomId }) => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [feedback, setFeedback] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Người dùng sửa field nào thì xóa lỗi của field đó
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status !== 'submitting') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return; // chặn bấm đúp

    const validationErrors = validateContact(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setStatus('submitting');
    setFeedback('');
    try {
      const body = await createContact({
        roomId,
        name: values.name.trim(),
        phone: values.phone.trim(),
        message: values.message.trim(),
      });
      setValues(INITIAL_VALUES);
      setErrors({});
      setStatus('success');
      setFeedback(body.message);
    } catch (err) {
      const data = err.response?.data;
      // Lỗi validate từ server (mảng { field, message }) được gán về đúng ô
      if (Array.isArray(data?.errors)) {
        setErrors(
          Object.fromEntries(data.errors.map(({ field, message }) => [field, message]))
        );
      }
      setStatus('error');
      setFeedback(data?.message || 'Không gửi được liên hệ. Vui lòng thử lại.');
    }
  };

  const submitting = status === 'submitting';

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <h2>Liên hệ chủ trọ</h2>

      <div className="contact-form__field">
        <label htmlFor="contact-name">Họ và tên</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={CONTACT_LIMITS.name.max}
          value={values.name}
          onChange={handleChange}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'contact-name-error' : undefined}
        />
        {errors.name && (
          <p id="contact-name-error" className="contact-form__error" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-phone">Số điện thoại</label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={20}
          value={values.phone}
          onChange={handleChange}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
        />
        {errors.phone && (
          <p id="contact-phone-error" className="contact-form__error" role="alert">
            {errors.phone}
          </p>
        )}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-message">Nội dung</label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          maxLength={CONTACT_LIMITS.message.max}
          value={values.message}
          onChange={handleChange}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
        />
        <small>
          {values.message.length}/{CONTACT_LIMITS.message.max}
        </small>
        {errors.message && (
          <p id="contact-message-error" className="contact-form__error" role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <button type="submit" disabled={submitting}>
        {submitting ? 'Đang gửi...' : 'Gửi liên hệ'}
      </button>

      {status === 'success' && (
        <p className="contact-form__success" role="status">
          {feedback}
        </p>
      )}
      {status === 'error' && (
        <p className="contact-form__error" role="alert">
          {feedback}
        </p>
      )}
    </form>
  );
};

export default ContactForm;
import { useState, useRef } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { createRentalRequest } from "../../api/contactApi";
import "./ContactForm.css";

export default function RentalRequestForm({ roomId }) {
  const { user, token } = useSelector((state) => state.auth);

  const [phone, setPhone] = useState(user?.phone || "");
  const [message, setMessage] = useState(
    "Tôi muốn đăng ký thuê phòng này."
  );

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const lockedRef = useRef(false);

  const returnTo = encodeURIComponent(
    `/tenant/find-room/${roomId}`
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (lockedRef.current) return;

    setError("");
    setSuccess("");

    const cleanPhone = phone.trim().replace(/[\s.-]/g, "");

    if (!/^(\+84|0)\d{9}$/.test(cleanPhone)) {
      setError("Số điện thoại không hợp lệ.");
      return;
    }

    if (message.trim().length < 10) {
      setError("Nội dung phải có ít nhất 10 ký tự.");
      return;
    }

    lockedRef.current = true;
    setLoading(true);

    try {
      const result = await createRentalRequest({
        roomId,
        phone: cleanPhone,
        message: message.trim(),
      });

      setSuccess(result.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể gửi yêu cầu thuê phòng."
      );
    } finally {
      lockedRef.current = false;
      setLoading(false);
    }
  };

  if (token && !user) {
    return <p>Đang xác thực tài khoản...</p>;
  }

  if (!user) {
    return (
      <div className="contact-form">
        <h2>Đăng ký thuê phòng</h2>

        <p>
          Bạn cần đăng nhập hoặc đăng ký tài khoản
          để gửi yêu cầu thuê phòng.
        </p>

        <Link
          className="room-card__link"
          to={`/login?redirect=${returnTo}`}
        >
          Đăng nhập để thuê phòng
        </Link>

        <Link
          className="room-card__link"
          to={`/register?redirect=${returnTo}`}
        >
          Tạo tài khoản mới
        </Link>
      </div>
    );
  }

  if (user.role !== "tenant") {
    return null;
  }

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
    >
      <h2>Đăng ký thuê phòng</h2>

      <div className="contact-form__field">
        <label>Họ và tên</label>
        <input value={user.fullName || ""} readOnly />
      </div>

      <div className="contact-form__field">
        <label>Email tài khoản</label>
        <input value={user.email || ""} readOnly />
      </div>

      <div className="contact-form__field">
        <label htmlFor="rental-phone">
          Số điện thoại
        </label>

        <input
          id="rental-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Nhập số điện thoại"
          maxLength={20}
          required
        />
      </div>

      <div className="contact-form__field">
        <label htmlFor="rental-message">
          Nội dung yêu cầu
        </label>

        <textarea
          id="rental-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1000}
          required
        />
      </div>

      <button type="submit" disabled={loading || !!success}>
        {loading
          ? "Đang gửi..."
          : success
          ? "Đã gửi yêu cầu"
          : "Gửi yêu cầu thuê phòng"}
      </button>

      {success && (
        <p className="contact-form__success" role="status">
          {success}
        </p>
      )}

      {error && (
        <p className="contact-form__error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
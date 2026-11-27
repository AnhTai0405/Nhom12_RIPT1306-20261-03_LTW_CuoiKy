import { useEffect, useState } from "react";
import {
  getTenantProfile,
  updateTenantProfile,
} from "../../api/tenantPortalApi";
import useTenantResource from "../../hooks/useTenantResource";
import PageState from "../../components/tenant/PageState";
import "./tenant.css";

const PHONE_REGEX = /^(\+84|0)\d{9}$/;

const normalizePhone = (phone) =>
  phone.trim().replace(/[\s.-]/g, "");

const validate = ({ fullName, phone }) => {
  const errors = {};
  const name = fullName.trim();

  if (name.length < 2 || name.length > 100) {
    errors.fullName = "Họ tên phải từ 2 đến 100 ký tự";
  }

  if (!PHONE_REGEX.test(normalizePhone(phone))) {
    errors.phone = "Số điện thoại không hợp lệ (ví dụ 0912345678)";
  }

  return errors;
};

const TenantProfile = () => {
  const {
    data: profile,
    loading,
    error,
    notFound,
    reload,
    setData,
  } = useTenantResource(getTenantProfile);

  const [values, setValues] = useState({
    fullName: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (profile) {
      setValues({
        fullName: profile.fullName ?? "",
        phone: profile.phone ?? "",
      });
    }
  }, [profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setStatus("idle");
    setFeedback("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (status === "saving") return;

    const validationErrors = validate(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setStatus("saving");
    setFeedback("");

    try {
      const body = await updateTenantProfile({
        fullName: values.fullName.trim(),
        phone: normalizePhone(values.phone),
      });

      setData({
        ...profile,
        ...body.data,
      });

      setStatus("success");
      setFeedback(body.message || "Đã cập nhật hồ sơ");
    } catch (err) {
      const data = err.response?.data;

      if (Array.isArray(data?.errors)) {
        setErrors(
          Object.fromEntries(
            data.errors.map(({ field, message }) => [
              field,
              message,
            ])
          )
        );
      }

      setStatus("error");
      setFeedback(
        data?.message || "Không cập nhật được hồ sơ."
      );
    }
  };

  const saving = status === "saving";

  return (
    <section
      className="tenant-page"
      aria-labelledby="tenant-profile-title"
    >
      <h1 id="tenant-profile-title">Hồ sơ cá nhân</h1>

      <PageState
        loading={loading}
        error={error}
        notFound={notFound}
        notFoundMessage="Không tìm thấy hồ sơ cá nhân."
        onRetry={reload}
      >
        {profile && (
          <form
            className="tenant-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="tenant-form__field">
              <label htmlFor="profile-email">Email</label>

              <input
                id="profile-email"
                type="email"
                value={profile.email ?? ""}
                readOnly
              />
            </div>

            <div className="tenant-form__field">
              <label htmlFor="profile-fullName">
                Họ và tên
              </label>

              <input
                id="profile-fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={values.fullName}
                onChange={handleChange}
                disabled={saving}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName
                    ? "profile-fullName-error"
                    : undefined
                }
              />

              {errors.fullName && (
                <p
                  id="profile-fullName-error"
                  className="tenant-form__error"
                  role="alert"
                >
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="tenant-form__field">
              <label htmlFor="profile-phone">
                Số điện thoại
              </label>

              <input
                id="profile-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                maxLength={20}
                value={values.phone}
                onChange={handleChange}
                disabled={saving}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone
                    ? "profile-phone-error"
                    : undefined
                }
              />

              {errors.phone && (
                <p
                  id="profile-phone-error"
                  className="tenant-form__error"
                  role="alert"
                >
                  {errors.phone}
                </p>
              )}
            </div>

            <button type="submit" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>

            {status === "success" && (
              <p
                className="tenant-form__success"
                role="status"
              >
                {feedback}
              </p>
            )}

            {status === "error" && (
              <p
                className="tenant-form__error"
                role="alert"
              >
                {feedback}
              </p>
            )}
          </form>
        )}
      </PageState>
    </section>
  );
};

export default TenantProfile;
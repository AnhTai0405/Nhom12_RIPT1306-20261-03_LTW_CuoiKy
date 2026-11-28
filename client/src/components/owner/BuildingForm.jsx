import { useEffect, useRef, useState } from "react";

const createInitialState = (initialData) => ({
  name: initialData?.name ?? "",
  address: initialData?.address ?? "",
  electricityPrice:
    initialData?.electricityPrice !== undefined
      ? String(initialData.electricityPrice)
      : "3500",
  waterPrice:
    initialData?.waterPrice !== undefined
      ? String(initialData.waterPrice)
      : "20000",
  description: initialData?.description ?? "",
  isActive: initialData?.isActive ?? true,
});

const validateForm = (values) => {
  const errors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Tên dãy trọ phải từ 2 ký tự trở lên";
  } else if (values.name.trim().length > 120) {
    errors.name = "Tên dãy trọ không vượt quá 120 ký tự";
  }

  if (values.address.trim().length < 5) {
    errors.address = "Địa chỉ phải từ 5 ký tự trở lên";
  } else if (values.address.trim().length > 255) {
    errors.address = "Địa chỉ không vượt quá 255 ký tự";
  }

  const electricityNum = Number(values.electricityPrice);
  if (
    values.electricityPrice === "" ||
    !Number.isFinite(electricityNum) ||
    electricityNum < 0
  ) {
    errors.electricityPrice = "Đơn giá điện phải là số không âm";
  }

  const waterNum = Number(values.waterPrice);
  if (
    values.waterPrice === "" ||
    !Number.isFinite(waterNum) ||
    waterNum < 0
  ) {
    errors.waterPrice = "Đơn giá nước phải là số không âm";
  }

  if (values.description.trim().length > 1000) {
    errors.description = "Mô tả không vượt quá 1000 ký tự";
  }

  return errors;
};

export default function BuildingForm({
  initialData = null,
  submitting = false,
  serverError = "",
  serverFieldErrors = {},
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialData?._id);
  const [formValues, setFormValues] = useState(() =>
    createInitialState(initialData)
  );
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [submitting, onCancel]);

  const mergedErrors = { ...serverFieldErrors, ...errors };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : value;

    setFormValues((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validateForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      name: formValues.name.trim(),
      address: formValues.address.trim(),
      electricityPrice: Math.round(Number(formValues.electricityPrice)),
      waterPrice: Math.round(Number(formValues.waterPrice)),
      description: formValues.description.trim(),
      isActive: formValues.isActive,
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="building-form-title"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        className="modal-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="building-form-title">
            {isEditing ? "Chỉnh sửa dãy trọ" : "Thêm dãy trọ mới"}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Đóng biểu mẫu"
            disabled={submitting}
            onClick={onCancel}
          >
            &times;
          </button>
        </div>

        <form className="owner-form" onSubmit={handleSubmit} noValidate>
          <div className="modal-body owner-form">
            {serverError && (
              <div className="owner-alert owner-alert-error">
                <span>{serverError}</span>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="building-name">
                Tên dãy trọ <span className="form-required">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="building-name"
                name="name"
                type="text"
                className={`form-input ${
                  mergedErrors.name ? "form-input-error" : ""
                }`}
                placeholder="VD: Dãy trọ A1 - Trần Phú"
                value={formValues.name}
                onChange={handleChange}
                disabled={submitting}
              />
              {mergedErrors.name && (
                <span className="form-error-text">{mergedErrors.name}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="building-address">
                Địa chỉ <span className="form-required">*</span>
              </label>
              <input
                id="building-address"
                name="address"
                type="text"
                className={`form-input ${
                  mergedErrors.address ? "form-input-error" : ""
                }`}
                placeholder="VD: Số 10 Trần Phú, Hà Đông, Hà Nội"
                value={formValues.address}
                onChange={handleChange}
                disabled={submitting}
              />
              {mergedErrors.address && (
                <span className="form-error-text">{mergedErrors.address}</span>
              )}
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="building-electricity">
                  Đơn giá điện (VND/kWh) <span className="form-required">*</span>
                </label>
                <input
                  id="building-electricity"
                  name="electricityPrice"
                  type="number"
                  min="0"
                  step="100"
                  className={`form-input ${
                    mergedErrors.electricityPrice ? "form-input-error" : ""
                  }`}
                  value={formValues.electricityPrice}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.electricityPrice && (
                  <span className="form-error-text">
                    {mergedErrors.electricityPrice}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="building-water">
                  Đơn giá nước (VND/m³) <span className="form-required">*</span>
                </label>
                <input
                  id="building-water"
                  name="waterPrice"
                  type="number"
                  min="0"
                  step="1000"
                  className={`form-input ${
                    mergedErrors.waterPrice ? "form-input-error" : ""
                  }`}
                  value={formValues.waterPrice}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.waterPrice && (
                  <span className="form-error-text">
                    {mergedErrors.waterPrice}
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="building-description">Mô tả thêm</label>
              <textarea
                id="building-description"
                name="description"
                rows="3"
                className={`form-textarea ${
                  mergedErrors.description ? "form-input-error" : ""
                }`}
                placeholder="Ghi chú về bãi xe, giờ giấc, tiện ích chung..."
                value={formValues.description}
                onChange={handleChange}
                disabled={submitting}
              />
              {mergedErrors.description && (
                <span className="form-error-text">
                  {mergedErrors.description}
                </span>
              )}
            </div>

            {isEditing && (
              <label className="form-checkbox-row" htmlFor="building-active">
                <input
                  id="building-active"
                  name="isActive"
                  type="checkbox"
                  checked={formValues.isActive}
                  onChange={handleChange}
                  disabled={submitting}
                />
                <span>Dãy trọ đang hoạt động</span>
              </label>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={onCancel}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? "Đang lưu..."
                : isEditing
                  ? "Lưu thay đổi"
                  : "Tạo dãy trọ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
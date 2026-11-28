import { useEffect, useRef, useState } from "react";

const getBuildingIdValue = (buildingField) => {
  if (!buildingField) return "";
  if (typeof buildingField === "object") return buildingField._id || "";
  return String(buildingField);
};

const createInitialState = (initialData, buildings) => ({
  buildingId:
    getBuildingIdValue(initialData?.buildingId) || buildings[0]?._id || "",
  roomNumber: initialData?.roomNumber ?? "",
  floor:
    initialData?.floor !== undefined ? String(initialData.floor) : "1",
  area:
    initialData?.area !== undefined ? String(initialData.area) : "20",
  price:
    initialData?.price !== undefined ? String(initialData.price) : "2500000",
  maxOccupants:
    initialData?.maxOccupants !== undefined
      ? String(initialData.maxOccupants)
      : "2",
  status: initialData?.status ?? "available",
  description: initialData?.description ?? "",
  imagesText: Array.isArray(initialData?.images)
    ? initialData.images.join("\n")
    : "",
});

const validateRoomForm = (values, isEditing) => {
  const errors = {};

  if (!values.buildingId) {
    errors.buildingId = "Vui lòng chọn dãy trọ";
  }

  if (values.roomNumber.trim().length < 1) {
    errors.roomNumber = "Số phòng không được để trống";
  } else if (values.roomNumber.trim().length > 30) {
    errors.roomNumber = "Số phòng không vượt quá 30 ký tự";
  }

  const priceNum = Number(values.price);
  if (values.price === "" || !Number.isFinite(priceNum) || priceNum < 0) {
    errors.price = "Giá thuê phải là số không âm";
  }

  const areaNum = Number(values.area);
  if (
    values.area === "" ||
    !Number.isFinite(areaNum) ||
    areaNum <= 0 ||
    areaNum > 1000
  ) {
    errors.area = "Diện tích phải lớn hơn 0 và tối đa 1000 m²";
  }

  const floorNum = Number(values.floor);
  if (
    values.floor === "" ||
    !Number.isInteger(floorNum) ||
    floorNum < 0 ||
    floorNum > 100
  ) {
    errors.floor = "Tầng phải là số nguyên từ 0 đến 100";
  }

  const maxOccupantsNum = Number(values.maxOccupants);
  if (
    values.maxOccupants === "" ||
    !Number.isInteger(maxOccupantsNum) ||
    maxOccupantsNum < 1 ||
    maxOccupantsNum > 20
  ) {
    errors.maxOccupants = "Số người tối đa phải là số nguyên từ 1 đến 20";
  }

  if (!isEditing && values.status === "occupied") {
    errors.status = "Không thể đặt trạng thái đang thuê khi tạo phòng mới";
  }

  if (values.description.trim().length > 1000) {
    errors.description = "Mô tả không vượt quá 1000 ký tự";
  }

  return errors;
};

export default function RoomForm({
  buildings = [],
  initialData = null,
  submitting = false,
  serverError = "",
  serverFieldErrors = {},
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialData?._id);
  const isOccupiedLocked =
    isEditing &&
    (initialData?.status === "occupied" ||
      Boolean(initialData?.hasActiveContract));

  const [formValues, setFormValues] = useState(() =>
    createInitialState(initialData, buildings)
  );
  const [errors, setErrors] = useState({});
  const firstFieldRef = useRef(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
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
    const { name, value } = event.target;

    setFormValues((prev) => ({
      ...prev,
      [name]: value,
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

    const validationErrors = validateRoomForm(formValues, isEditing);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const images = formValues.imagesText
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      buildingId: formValues.buildingId,
      roomNumber: formValues.roomNumber.trim(),
      floor: Number(formValues.floor),
      area: Number(Number(formValues.area).toFixed(2)),
      price: Math.round(Number(formValues.price)),
      maxOccupants: Number(formValues.maxOccupants),
      description: formValues.description.trim(),
      images,
    };

    if (!isOccupiedLocked) {
      payload.status = formValues.status;
    }

    onSubmit(payload);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-form-title"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        className="modal-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="room-form-title">
            {isEditing ? `Chỉnh sửa phòng ${initialData.roomNumber}` : "Thêm phòng trọ mới"}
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

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="room-building">
                  Dãy trọ <span className="form-required">*</span>
                </label>
                <select
                  ref={firstFieldRef}
                  id="room-building"
                  name="buildingId"
                  className={`form-input ${
                    mergedErrors.buildingId ? "form-input-error" : ""
                  }`}
                  value={formValues.buildingId}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="">-- Chọn dãy trọ --</option>
                  {buildings.map((building) => (
                    <option key={building._id} value={building._id}>
                      {building.name}
                    </option>
                  ))}
                </select>
                {mergedErrors.buildingId && (
                  <span className="form-error-text">
                    {mergedErrors.buildingId}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="room-number">
                  Số phòng <span className="form-required">*</span>
                </label>
                <input
                  id="room-number"
                  name="roomNumber"
                  type="text"
                  className={`form-input ${
                    mergedErrors.roomNumber ? "form-input-error" : ""
                  }`}
                  placeholder="VD: P101"
                  value={formValues.roomNumber}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.roomNumber && (
                  <span className="form-error-text">
                    {mergedErrors.roomNumber}
                  </span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="room-price">
                  Giá thuê / tháng (VND) <span className="form-required">*</span>
                </label>
                <input
                  id="room-price"
                  name="price"
                  type="number"
                  min="0"
                  step="50000"
                  className={`form-input ${
                    mergedErrors.price ? "form-input-error" : ""
                  }`}
                  value={formValues.price}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.price && (
                  <span className="form-error-text">{mergedErrors.price}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="room-area">
                  Diện tích (m²) <span className="form-required">*</span>
                </label>
                <input
                  id="room-area"
                  name="area"
                  type="number"
                  min="1"
                  step="0.5"
                  className={`form-input ${
                    mergedErrors.area ? "form-input-error" : ""
                  }`}
                  value={formValues.area}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.area && (
                  <span className="form-error-text">{mergedErrors.area}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="room-floor">Tầng</label>
                <input
                  id="room-floor"
                  name="floor"
                  type="number"
                  min="0"
                  max="100"
                  className={`form-input ${
                    mergedErrors.floor ? "form-input-error" : ""
                  }`}
                  value={formValues.floor}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.floor && (
                  <span className="form-error-text">{mergedErrors.floor}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="room-max-occupants">Số người ở tối đa</label>
                <input
                  id="room-max-occupants"
                  name="maxOccupants"
                  type="number"
                  min="1"
                  max="20"
                  className={`form-input ${
                    mergedErrors.maxOccupants ? "form-input-error" : ""
                  }`}
                  value={formValues.maxOccupants}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {mergedErrors.maxOccupants && (
                  <span className="form-error-text">
                    {mergedErrors.maxOccupants}
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="room-status">Trạng thái phòng</label>
              <select
                id="room-status"
                name="status"
                className={`form-input ${
                  mergedErrors.status ? "form-input-error" : ""
                }`}
                value={formValues.status}
                onChange={handleChange}
                disabled={submitting || isOccupiedLocked}
              >
                <option value="available">Còn trống</option>
                {isOccupiedLocked && (
                  <option value="occupied">Đang thuê (theo hợp đồng)</option>
                )}
                <option value="maintenance">Đang sửa chữa</option>
              </select>
              {isOccupiedLocked && (
                <span className="form-helper-text">
                  Phòng đang có hợp đồng hiệu lực nên không thể đổi trạng thái thủ công.
                </span>
              )}
              {mergedErrors.status && (
                <span className="form-error-text">{mergedErrors.status}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="room-description">Mô tả tiện nghi</label>
              <textarea
                id="room-description"
                name="description"
                rows="3"
                className={`form-textarea ${
                  mergedErrors.description ? "form-input-error" : ""
                }`}
                placeholder="VD: Có điều hòa, nóng lạnh, ban công thoáng..."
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

            <div className="form-field">
              <label htmlFor="room-images">
                Liên kết ảnh phòng (tùy chọn, mỗi dòng 1 URL)
              </label>
              <textarea
                id="room-images"
                name="imagesText"
                rows="2"
                className={`form-textarea ${
                  mergedErrors.images ? "form-input-error" : ""
                }`}
                placeholder="https://..."
                value={formValues.imagesText}
                onChange={handleChange}
                disabled={submitting}
              />
              {mergedErrors.images && (
                <span className="form-error-text">{mergedErrors.images}</span>
              )}
            </div>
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
                  : "Tạo phòng"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
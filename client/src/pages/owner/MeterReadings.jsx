
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchReadingOptions,
  saveBulkReadings,
  clearReadingMessages,
  resetReadings,
} from "../../store/readingSlice";
import "../../styles/meter-readings.css";

const formatMoney = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);

const formatNumber = (value) =>
  new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 3,
  }).format(value || 0);

const numberFields = [
  "electricityOld",
  "electricityNew",
  "waterOld",
  "waterNew",
];

const getInitialPeriod = () => {
  const now = new Date();

  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
};

const getRow = (room, drafts) => ({
  electricityOld: room.electricityOld ?? "",
  electricityNew:
    room.currentReading?.electricityNew ?? "",
  waterOld: room.waterOld ?? "",
  waterNew:
    room.currentReading?.waterNew ?? "",
  note: room.currentReading?.note ?? "",
  ...drafts[room._id],
});

const isValidNumber = (value) =>
  String(value ?? "").trim() !== "" &&
  Number.isFinite(Number(value)) &&
  Number(value) >= 0 &&
  Number(value) <= Number.MAX_SAFE_INTEGER;

const isValidRow = (row) =>
  numberFields.every((field) =>
    isValidNumber(row[field])
  ) &&
  Number(row.electricityNew) >=
    Number(row.electricityOld) &&
  Number(row.waterNew) >= Number(row.waterOld);

const getUsage = (oldValue, newValue) => {
  if (
    !isValidNumber(oldValue) ||
    !isValidNumber(newValue) ||
    Number(newValue) < Number(oldValue)
  ) {
    return null;
  }

  return Number(newValue) - Number(oldValue);
};

export default function MeterReadings() {
  const dispatch = useDispatch();

  const {
    rooms,
    buildings,
    month: loadedMonth,
    year: loadedYear,
    loading,
    saving,
    error,
    success,
    summary,
  } = useSelector((state) => state.readings);

  const [period, setPeriod] = useState(getInitialPeriod);
  const [buildingId, setBuildingId] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [drafts, setDrafts] = useState({});
  const [localError, setLocalError] = useState("");
  const [ready, setReady] = useState(false);

  const { month, year } = period;

  useEffect(() => {
    let cancelled = false;

    dispatch(
      fetchReadingOptions({ month, year })
    )
      .unwrap()
      .then(() => {
        if (!cancelled) {
          setReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReady(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, month, year]);

  useEffect(() => {
    return () => {
      dispatch(resetReadings());
    };
  }, [dispatch]);

  const periodMatches =
    loadedMonth === month &&
    loadedYear === year;

  const visibleRooms = useMemo(() => {
    if (!ready || !periodMatches) {
      return [];
    }

    const search = keyword.trim().toLowerCase();

    return rooms.filter((room) => {
      const matchesBuilding =
        buildingId === "all" ||
        room.buildingId?._id === buildingId;

      const matchesKeyword = [
        room.roomNumber,
        room.buildingId?.name,
        room.buildingId?.address,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search)
      );

      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "saved" &&
          room.hasReading) ||
        (filterStatus === "unsaved" &&
          !room.hasReading);

      return (
        matchesBuilding &&
        matchesKeyword &&
        matchesStatus
      );
    });
  }, [
    rooms,
    ready,
    periodMatches,
    buildingId,
    keyword,
    filterStatus,
  ]);

  const dirtyRooms = useMemo(
    () =>
      rooms.filter((room) =>
        Object.hasOwn(drafts, room._id)
      ),
    [rooms, drafts]
  );

  const statistics = useMemo(() => {
    const result = {
      total: visibleRooms.length,
      saved: 0,
      electricity: 0,
      water: 0,
      cost: 0,
    };

    for (const room of visibleRooms) {
      if (room.hasReading) {
        result.saved += 1;
      }

      const row = getRow(room, drafts);

      const electricity = getUsage(
        row.electricityOld,
        row.electricityNew
      );

      const water = getUsage(
        row.waterOld,
        row.waterNew
      );

      result.electricity += electricity ?? 0;
      result.water += water ?? 0;

      result.cost +=
        (electricity ?? 0) *
          (room.buildingId?.electricityPrice ?? 0) +
        (water ?? 0) *
          (room.buildingId?.waterPrice ?? 0);
    }

    return result;
  }, [visibleRooms, drafts]);

  const confirmDiscard = () =>
    Object.keys(drafts).length === 0 ||
    window.confirm(
      "Bạn có dữ liệu chưa lưu. Bạn có muốn bỏ thay đổi không?"
    );

  const changePeriod = (field, value) => {
    if (saving || !confirmDiscard()) return;

    setReady(false);
    setDrafts({});
    setLocalError("");
    dispatch(clearReadingMessages());

    setPeriod((previous) => ({
      ...previous,
      [field]: Number(value),
    }));
  };

  const reload = async () => {
    if (!confirmDiscard()) return;

    setReady(false);
    setDrafts({});
    setLocalError("");
    dispatch(clearReadingMessages());

    try {
      await dispatch(
        fetchReadingOptions({ month, year })
      ).unwrap();

      setReady(true);
    } catch {
      setReady(false);
    }
  };

  const handleChange = (roomId, field, value) => {
    setLocalError("");
    dispatch(clearReadingMessages());

    setDrafts((previous) => ({
      ...previous,
      [roomId]: {
        ...previous[roomId],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    if (
      saving ||
      loading ||
      !ready ||
      !periodMatches
    ) {
      return;
    }

    setLocalError("");

    if (dirtyRooms.length === 0) {
      setLocalError("Chưa có dữ liệu thay đổi.");
      return;
    }

    if (dirtyRooms.length > 200) {
      setLocalError(
        "Chỉ được lưu tối đa 200 phòng mỗi lần."
      );
      return;
    }

    const readings = [];

    for (const room of dirtyRooms) {
      const row = getRow(room, drafts);

      if (!isValidRow(row)) {
        setLocalError(
          `Phòng ${room.roomNumber}: Chỉ số không hợp lệ hoặc chỉ số mới nhỏ hơn chỉ số cũ.`
        );
        return;
      }

      readings.push({
        roomId: room._id,
        electricityOld: Number(row.electricityOld),
        electricityNew: Number(row.electricityNew),
        waterOld: Number(row.waterOld),
        waterNew: Number(row.waterNew),
        note: String(row.note || "").trim(),
      });
    }

    try {
      await dispatch(
        saveBulkReadings({
          month,
          year,
          readings,
        })
      ).unwrap();
    } catch {
      return;
    }

    setDrafts({});
    setReady(false);

    try {
      await dispatch(
        fetchReadingOptions({ month, year })
      ).unwrap();

      setReady(true);
    } catch {
      setLocalError(
        "Đã lưu dữ liệu nhưng không tải lại được danh sách. Vui lòng nhấn Làm mới."
      );
    }
  };

  const busy = loading || saving;

  return (
    <div className="meter-page">
      <header className="meter-heading">
        <div>
          <span className="meter-eyebrow">
            QUẢN LÝ NHÀ TRỌ
          </span>

          <h1>Quản lý điện nước</h1>

          <p>
            Nhập chỉ số và theo dõi mức tiêu thụ
            điện nước hàng tháng
          </p>
        </div>

        <div className="meter-actions">
          <button
            type="button"
            className="meter-secondary"
            onClick={reload}
            disabled={busy}
          >
            Làm mới
          </button>

          <button
            type="button"
            className="meter-primary"
            onClick={handleSave}
            disabled={
              busy ||
              !ready ||
              !periodMatches ||
              dirtyRooms.length === 0
            }
          >
            {saving
              ? "Đang lưu..."
              : `Lưu tất cả (${dirtyRooms.length})`}
          </button>
        </div>
      </header>

      {(error || localError) && (
        <div className="meter-error" role="alert">
          {localError || error}
        </div>
      )}

      {success && (
        <div className="meter-success" role="status">
          {success}

          {summary && (
            <p>
              Tạo mới: {summary.created} phòng.
              Cập nhật: {summary.updated} phòng.
            </p>
          )}
        </div>
      )}

      <section className="meter-stats">
        <article className="meter-stat">
          <span>Tổng số phòng</span>
          <strong>{statistics.total}</strong>
          <small>
            Đã nhập: {statistics.saved}/
            {statistics.total}
          </small>
        </article>

        <article className="meter-stat meter-stat-electric">
          <span>Điện tiêu thụ</span>
          <strong>
            {formatNumber(statistics.electricity)}
          </strong>
          <small>kWh trong kỳ</small>
        </article>

        <article className="meter-stat meter-stat-water">
          <span>Nước tiêu thụ</span>
          <strong>
            {formatNumber(statistics.water)}
          </strong>
          <small>m³ trong kỳ</small>
        </article>

        <article className="meter-stat meter-stat-money">
          <span>Chi phí dự tính</span>
          <strong>
            {formatMoney(statistics.cost)}
          </strong>
          <small>Theo đơn giá hiện tại</small>
        </article>
      </section>

      <section className="meter-card">
        <div className="meter-card-heading">
          <h2>Bảng ghi chỉ số điện nước</h2>

          <span className="meter-period">
            Tháng {month}/{year}
          </span>
        </div>

        <div className="meter-filters">
          <label>
            Tháng

            <select
              value={month}
              disabled={busy}
              onChange={(e) =>
                changePeriod("month", e.target.value)
              }
            >
              {Array.from(
                { length: 12 },
                (_, index) => index + 1
              ).map((item) => (
                <option key={item} value={item}>
                  Tháng {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Năm

            <select
              value={year}
              disabled={busy}
              onChange={(e) =>
                changePeriod("year", e.target.value)
              }
            >
              {Array.from(
                { length: 101 },
                (_, index) => 2000 + index
              ).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Dãy trọ

            <select
              value={buildingId}
              disabled={busy}
              onChange={(e) =>
                setBuildingId(e.target.value)
              }
            >
              <option value="all">
                Tất cả dãy trọ
              </option>

              {buildings.map((building) => (
                <option
                  key={building._id}
                  value={building._id}
                >
                  {building.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Trạng thái

            <select
              value={filterStatus}
              disabled={busy}
              onChange={(e) =>
                setFilterStatus(e.target.value)
              }
            >
              <option value="all">Tất cả</option>
              <option value="saved">Đã nhập</option>
              <option value="unsaved">
                Chưa nhập
              </option>
            </select>
          </label>

          <label>
            Tìm kiếm

            <input
              type="search"
              value={keyword}
              placeholder="Tên phòng, dãy trọ..."
              onChange={(e) =>
                setKeyword(e.target.value)
              }
            />
          </label>
        </div>

        <div className="meter-notice">
          Chỉ số cũ được gợi ý từ kỳ gần nhất.
          Nhập đầy đủ chỉ số điện và nước trước khi lưu.
          Các dòng đã thay đổi sẽ được lưu cùng lúc,
          kể cả khi đang bị ẩn bởi bộ lọc.
        </div>

        {loading ? (
          <div className="meter-empty">
            Đang tải dữ liệu điện nước...
          </div>
        ) : !ready || !periodMatches ? (
          <div className="meter-empty">
            {error
              ? "Không thể tải dữ liệu. Vui lòng làm mới."
              : "Đang chuẩn bị dữ liệu..."}
          </div>
        ) : visibleRooms.length === 0 ? (
          <div className="meter-empty">
            Không tìm thấy phòng trọ phù hợp.
          </div>
        ) : (
          <div className="meter-table-wrapper">
            <table className="meter-table">
              <thead>
                <tr>
                  <th rowSpan={2}>STT</th>
                  <th rowSpan={2}>Phòng trọ</th>
                  <th colSpan={3} className="meter-electric-head">
                    Điện (kWh)
                  </th>
                  <th colSpan={3} className="meter-water-head">
                    Nước (m³)
                  </th>
                  <th rowSpan={2}>Chi phí dự tính</th>
                  <th rowSpan={2}>Ghi chú</th>
                  <th rowSpan={2}>Trạng thái</th>
                </tr>

                <tr>
                  <th>Chỉ số cũ</th>
                  <th>Chỉ số mới</th>
                  <th>Tiêu thụ</th>
                  <th>Chỉ số cũ</th>
                  <th>Chỉ số mới</th>
                  <th>Tiêu thụ</th>
                </tr>
              </thead>

              <tbody>
                {visibleRooms.map((room, index) => {
                  const row = getRow(room, drafts);

                  const electricity = getUsage(
                    row.electricityOld,
                    row.electricityNew
                  );

                  const water = getUsage(
                    row.waterOld,
                    row.waterNew
                  );

                  const changed = Object.hasOwn(
                    drafts,
                    room._id
                  );

                  const invalid =
                    changed && !isValidRow(row);

                  const cost =
                    (electricity ?? 0) *
                      (room.buildingId
                        ?.electricityPrice ?? 0) +
                    (water ?? 0) *
                      (room.buildingId
                        ?.waterPrice ?? 0);

                  const renderInput = (field) => (
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={row[field]}
                      disabled={busy}
                      aria-label={`${room.roomNumber} ${field}`}
                      onChange={(e) =>
                        handleChange(
                          room._id,
                          field,
                          e.target.value
                        )
                      }
                      className={
                        invalid ? "meter-invalid" : ""
                      }
                    />
                  );

                  return (
                    <tr
                      key={room._id}
                      className={
                        changed ? "meter-row-changed" : ""
                      }
                    >
                      <td>{index + 1}</td>

                      <td className="meter-room">
                        <strong>{room.roomNumber}</strong>
                        <small>
                          {room.buildingId?.name || "—"}
                        </small>
                      </td>

                      <td>
                        {renderInput("electricityOld")}
                      </td>

                      <td>
                        {renderInput("electricityNew")}
                      </td>

                      <td className="meter-electric-value">
                        {electricity === null
                          ? "—"
                          : formatNumber(electricity)}
                      </td>

                      <td>
                        {renderInput("waterOld")}
                      </td>

                      <td>
                        {renderInput("waterNew")}
                      </td>

                      <td className="meter-water-value">
                        {water === null
                          ? "—"
                          : formatNumber(water)}
                      </td>

                      <td className="meter-money-value">
                        {electricity === null ||
                        water === null
                          ? "—"
                          : formatMoney(cost)}
                      </td>

                      <td>
                        <input
                          type="text"
                          className="meter-note-input"
                          placeholder="Ghi chú..."
                          value={row.note}
                          maxLength={1000}
                          disabled={busy}
                          aria-label={`Ghi chú ${room.roomNumber}`}
                          onChange={(e) =>
                            handleChange(
                              room._id,
                              "note",
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <span
                          className={`meter-badge ${
                            invalid
                              ? "invalid"
                              : changed
                                ? "changed"
                                : room.hasReading
                                  ? "saved"
                                  : "unsaved"
                          }`}
                        >
                          {invalid
                            ? "Chưa hợp lệ"
                            : changed
                              ? "Chưa lưu"
                              : room.hasReading
                                ? "Đã nhập"
                                : "Chưa nhập"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer className="meter-card-footer">
          <span>
            Hiển thị {visibleRooms.length} phòng
          </span>

          <span>
            {dirtyRooms.length} phòng có thay đổi
            chưa lưu
          </span>
        </footer>
      </section>
    </div>
  );
}

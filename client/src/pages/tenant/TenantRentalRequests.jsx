import { Link } from "react-router-dom";
import { getMyRentalRequests } from "../../api/contactApi";
import useTenantResource from "../../hooks/useTenantResource";
import { formatCurrency } from "../../utils/format";
import "./tenant.css";

const statusLabels = {
  new: "Chờ chủ trọ liên hệ",
  contacted: "Chủ trọ đã tiếp nhận",
  closed: "Đã đóng yêu cầu",
};

const statusColors = {
  new: "#d97706",
  contacted: "#2563eb",
  closed: "#64748b",
};

export default function TenantRentalRequests() {
  const { data, loading, error, reload } =
    useTenantResource(getMyRentalRequests);

  const requests = Array.isArray(data) ? data : [];

  return (
    <section className="tenant-page">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        <h1>Yêu cầu thuê phòng của tôi</h1>

        <Link
          to="/tenant/find-room"
          style={{
            background: "#2563eb",
            color: "#fff",
            padding: "12px 20px",
            borderRadius: "8px",
            textDecoration: "none",
          }}
        >
          Tìm phòng trọ
        </Link>
      </div>

      {loading && <p>Đang tải yêu cầu thuê phòng...</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button onClick={reload}>Thử lại</button>
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="tenant-empty">
          <h2>Bạn chưa gửi yêu cầu thuê phòng</h2>

          <p>
            Hãy tìm phòng phù hợp và gửi yêu cầu
            đến chủ trọ.
          </p>

          <Link to="/tenant/find-room">
            Tìm phòng ngay
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        requests.map((request) => (
          <article
            key={request._id}
            style={{
              border: "1px solid #64748b55",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <h3>
                Phòng{" "}
                {request.roomId?.roomNumber ||
                  "Không còn tồn tại"}
              </h3>

              <strong
                style={{
                  color:
                    statusColors[request.status] ||
                    "#64748b",
                }}
              >
                {statusLabels[request.status] ||
                  request.status}
              </strong>
            </div>

            <p>
              Dãy trọ:{" "}
              {request.roomId?.buildingId?.name || "—"}
            </p>

            <p>
              Địa chỉ:{" "}
              {request.roomId?.buildingId?.address || "—"}
            </p>

            <p>
              Giá thuê:{" "}
              {request.roomId?.price != null
                ? formatCurrency(request.roomId.price) +
                  "/tháng"
                : "—"}
            </p>

            <p>Nội dung: {request.message}</p>

            <small>
              Ngày gửi:{" "}
              {new Date(request.createdAt).toLocaleString(
                "vi-VN"
              )}
            </small>

            {request.roomId?.status === "available" && (
              <div style={{ marginTop: "14px" }}>
                <Link
                  to={`/tenant/find-room/${request.roomId._id}`}
                >
                  Xem chi tiết phòng
                </Link>
              </div>
            )}
          </article>
        ))}
    </section>
  );
}
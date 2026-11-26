
import { useState, useEffect } from "react";
import tenantApi from "../../api/tenantApi";
import "../../styles/tenants.css";

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [showDetail, setShowDetail] = useState(false);

  const loadTenants = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await tenantApi.getAll();
      setTenants(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách người thuê"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        const response = await tenantApi.getAll();

        if (!cancelled) {
          setTenants(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Không thể tải danh sách người thuê"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeCount = tenants.filter(
    (tenant) => tenant.isActive
  ).length;

  const inactiveCount = tenants.length - activeCount;

  const filteredTenants = tenants.filter((tenant) => {
    const search = keyword.trim().toLowerCase();

    const matchesKeyword = [
      tenant.fullName,
      tenant.email,
      tenant.phone,
    ].some((value) =>
      String(value || "").toLowerCase().includes(search)
    );

    const matchesStatus =
      status === "all" ||
      (status === "active" && tenant.isActive) ||
      (status === "inactive" && !tenant.isActive);

    return matchesKeyword && matchesStatus;
  });

  const viewDetail = async (id) => {
    setShowDetail(true);
    setSelectedTenant(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await tenantApi.getById(id);
      setSelectedTenant(response.data.data);
    } catch (err) {
      setDetailError(
        err.response?.data?.message ||
          "Không thể tải thông tin người thuê"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const formatMoney = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value || 0);

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString("vi-VN")
      : "—";

  const contractStatuses = {
    pending: "Chờ hiệu lực",
    active: "Đang hiệu lực",
    expired: "Hết hạn",
    terminated: "Đã kết thúc",
  };

  return (
    <div className="tenants-page">
      <div className="tenants-heading">
        <div>
          <h1>Quản lý người thuê</h1>
          <p>Theo dõi và quản lý thông tin khách thuê trọ</p>
        </div>

        <button
          className="tenants-primary"
          onClick={loadTenants}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      <div className="tenants-stats">
        <div className="tenants-stat">
          <p>Tổng người thuê</p>
          <strong>{tenants.length}</strong>
        </div>

        <div className="tenants-stat tenants-stat-active">
          <p>Tài khoản hoạt động</p>
          <strong>{activeCount}</strong>
        </div>

        <div className="tenants-stat tenants-stat-inactive">
          <p>Tài khoản vô hiệu hóa</p>
          <strong>{inactiveCount}</strong>
        </div>
      </div>

      <div className="tenants-card">
        <div className="tenants-toolbar">
          <input
            type="search"
            placeholder="Tìm theo tên, email, số điện thoại..."
            aria-label="Tìm kiếm người thuê"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <select
            aria-label="Lọc trạng thái tài khoản"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Vô hiệu hóa</option>
          </select>
        </div>

        {loading ? (
          <p className="tenants-message">
            Đang tải danh sách người thuê...
          </p>
        ) : error ? (
          <div className="tenants-error" role="alert">
            <p>{error}</p>
            <button onClick={loadTenants}>Thử lại</button>
          </div>
        ) : filteredTenants.length === 0 ? (
          <p className="tenants-message">
            Không tìm thấy người thuê phù hợp.
          </p>
        ) : (
          <div className="tenants-table-wrapper">
            <table className="tenants-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Họ và tên</th>
                  <th>Email</th>
                  <th>Số điện thoại</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredTenants.map((tenant, index) => (
                  <tr key={tenant._id}>
                    <td>{index + 1}</td>
                    <td>{tenant.fullName}</td>
                    <td>{tenant.email}</td>
                    <td>{tenant.phone || "Chưa cập nhật"}</td>
                    <td>
                      <span
                        className={
                          tenant.isActive
                            ? "tenants-badge active"
                            : "tenants-badge inactive"
                        }
                      >
                        {tenant.isActive
                          ? "Hoạt động"
                          : "Vô hiệu hóa"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="tenants-detail-button"
                        onClick={() => viewDetail(tenant._id)}
                        disabled={detailLoading}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="tenants-table-footer">
          Hiển thị {filteredTenants.length}/{tenants.length} người thuê
        </div>
      </div>

      {showDetail && (
        <div
          className="tenants-modal-overlay"
          onClick={() => setShowDetail(false)}
        >
          <section
            className="tenants-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tenant-detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tenants-modal-header">
              <h2 id="tenant-detail-title">
                Chi tiết người thuê
              </h2>

              <button
                aria-label="Đóng"
                onClick={() => setShowDetail(false)}
              >
                ×
              </button>
            </div>

            {detailLoading ? (
              <p>Đang tải thông tin...</p>
            ) : detailError ? (
              <p className="tenants-error">{detailError}</p>
            ) : selectedTenant ? (
              <>
                <div className="tenants-info">
                  <p>
                    <strong>Họ tên:</strong>{" "}
                    {selectedTenant.fullName}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {selectedTenant.email}
                  </p>

                  <p>
                    <strong>Số điện thoại:</strong>{" "}
                    {selectedTenant.phone || "Chưa cập nhật"}
                  </p>

                  <p>
                    <strong>Trạng thái tài khoản:</strong>{" "}
                    {selectedTenant.isActive
                      ? "Hoạt động"
                      : "Vô hiệu hóa"}
                  </p>

                  <p>
                    <strong>Ngày đăng ký:</strong>{" "}
                    {formatDate(selectedTenant.createdAt)}
                  </p>
                </div>

                <h3>Lịch sử hợp đồng</h3>

                {selectedTenant.contracts?.length ? (
                  selectedTenant.contracts.map((contract) => (
                    <div
                      className="tenants-contract"
                      key={contract._id}
                    >
                      <p>
                        <strong>Phòng:</strong>{" "}
                        {contract.roomId?.roomNumber || "—"}
                      </p>

                      <p>
                        <strong>Dãy trọ:</strong>{" "}
                        {contract.roomId?.buildingId?.name || "—"}
                      </p>

                      <p>
                        <strong>Tiền thuê:</strong>{" "}
                        {formatMoney(contract.monthlyRent)}
                        /tháng
                      </p>

                      <p>
                        <strong>Tiền cọc:</strong>{" "}
                        {formatMoney(contract.deposit)}
                      </p>

                      <p>
                        <strong>Thời hạn:</strong>{" "}
                        {formatDate(contract.startDate)}
                        {" - "}
                        {formatDate(contract.endDate)}
                      </p>

                      <p>
                        <strong>Trạng thái:</strong>{" "}
                        {contractStatuses[contract.status] ||
                          contract.status}
                      </p>
                    </div>
                  ))
                ) : (
                  <p>Chưa có hợp đồng.</p>
                )}
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}

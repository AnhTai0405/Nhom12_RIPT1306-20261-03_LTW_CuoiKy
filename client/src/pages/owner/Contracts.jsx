
import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CreateContractModal from "../../components/contracts/CreateContractModal";
import ContractDetailModal from "../../components/contracts/ContractDetailModal";
import contractApi from "../../api/contractApi";
import "../../styles/contracts.css";

const statusLabels = {
  pending: "Chờ hiệu lực",
  active: "Đang hiệu lực",
  expired: "Hết hạn",
  terminated: "Đã kết thúc",
};

const formatMoney = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value ?? 0);

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN")
    : "—";

export default function Contracts() {
  const location = useLocation();
  const navigate = useNavigate();
  const [rentalRequest, setRentalRequest] = useState(
    () => location.state?.rentalRequest || null
  );
  const [contracts, setContracts] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(() => !!rentalRequest);
  const [selectedContractId, setSelectedContractId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadContracts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await contractApi.getAll();

      setContracts(
        Array.isArray(response.data.data)
          ? response.data.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách hợp đồng"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        const response = await contractApi.getAll();

        if (!cancelled) {
          setContracts(
            Array.isArray(response.data.data)
              ? response.data.data
              : []
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Không thể tải danh sách hợp đồng"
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

  const statistics = useMemo(() => {
    return {
      total: contracts.length,
      pending: contracts.filter(
        (item) => item.status === "pending"
      ).length,
      active: contracts.filter(
        (item) => item.status === "active"
      ).length,
      expired: contracts.filter(
        (item) => item.status === "expired"
      ).length,
      terminated: contracts.filter(
        (item) => item.status === "terminated"
      ).length,
    };
  }, [contracts]);

  const filteredContracts = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return contracts.filter((contract) => {
      const matchesKeyword = [
        contract._id,
        contract.tenantId?.fullName,
        contract.tenantId?.email,
        contract.roomId?.roomNumber,
        contract.roomId?.buildingId?.name,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search)
      );

      const matchesStatus =
        status === "all" ||
        contract.status === status;

      return matchesKeyword && matchesStatus;
    });
  }, [contracts, keyword, status]);

  const closeCreate = () => {
    setShowCreate(false);
    setRentalRequest(null);
    navigate("/owner/contracts", { replace: true, state: null });
  };

  const handleCreateSuccess = () => {
    closeCreate();
    setShowCreate(false);
    setSuccessMessage("Tạo hợp đồng thành công!");
    setKeyword("");
    setStatus("all");
    loadContracts();
  };

  const handleOpenDetail = (id) => {
    setSuccessMessage("");
    setSelectedContractId(id);
  };

  const handleDetailSuccess = (message) => {
    setSelectedContractId(null);
    setSuccessMessage(
      message || "Cập nhật hợp đồng thành công!"
    );
    loadContracts();
  };

  return (
    <div className="contracts-page">
      <div className="contracts-heading">
        <div>
          <h1>Quản lý hợp đồng</h1>
          <p>
            Theo dõi và quản lý hợp đồng thuê phòng
          </p>
        </div>

        <div className="contracts-heading-actions">
          <button
            type="button"
            className="contracts-secondary"
            onClick={loadContracts}
            disabled={loading}
          >
            Làm mới
          </button>

          <button
            type="button"
            className="contracts-primary"
            onClick={() => {
              setSuccessMessage("");
              setShowCreate(true);
            }}
          >
            + Tạo hợp đồng
          </button>
        </div>
      </div>

      {successMessage && (
        <div
          className="contracts-success"
          role="status"
        >
          {successMessage}
        </div>
      )}

      <div className="contracts-stats">
        <div className="contracts-stat">
          <p>Tổng hợp đồng</p>
          <strong>{statistics.total}</strong>
        </div>

        <div className="contracts-stat stat-active">
          <p>Đang hiệu lực</p>
          <strong>{statistics.active}</strong>
        </div>

        <div className="contracts-stat stat-pending">
          <p>Chờ hiệu lực</p>
          <strong>{statistics.pending}</strong>
        </div>

        <div className="contracts-stat stat-expired">
          <p>Hết hạn</p>
          <strong>{statistics.expired}</strong>
        </div>

        <div className="contracts-stat stat-terminated">
          <p>Đã kết thúc</p>
          <strong>{statistics.terminated}</strong>
        </div>
      </div>

      <div className="contracts-card">
        <div className="contracts-toolbar">
          <input
            type="search"
            placeholder="Tìm theo người thuê, email, phòng..."
            aria-label="Tìm kiếm hợp đồng"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <select
            aria-label="Lọc trạng thái hợp đồng"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">
              Tất cả trạng thái
            </option>

            <option value="pending">
              Chờ hiệu lực
            </option>

            <option value="active">
              Đang hiệu lực
            </option>

            <option value="expired">
              Hết hạn
            </option>

            <option value="terminated">
              Đã kết thúc
            </option>
          </select>
        </div>

        {loading ? (
          <div className="contracts-message">
            Đang tải danh sách hợp đồng...
          </div>
        ) : error ? (
          <div
            className="contracts-error"
            role="alert"
          >
            <p>{error}</p>

            <button
              type="button"
              className="contracts-primary"
              onClick={loadContracts}
            >
              Thử lại
            </button>
          </div>
        ) : filteredContracts.length === 0 ? (
          <div className="contracts-message">
            Không tìm thấy hợp đồng phù hợp.
          </div>
        ) : (
          <div className="contracts-table-wrapper">
            <table className="contracts-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Phòng trọ</th>
                  <th>Người thuê</th>
                  <th>Tiền thuê/tháng</th>
                  <th>Tiền cọc</th>
                  <th>Ngày bắt đầu</th>
                  <th>Ngày kết thúc</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredContracts.map(
                  (contract, index) => (
                    <tr key={contract._id}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>
                          {contract.roomId?.roomNumber ||
                            "—"}
                        </strong>

                        <small>
                          {contract.roomId?.buildingId
                            ?.name || "—"}
                        </small>
                      </td>

                      <td>
                        <strong>
                          {contract.tenantId?.fullName ||
                            "—"}
                        </strong>

                        <small>
                          {contract.tenantId?.email ||
                            "—"}
                        </small>
                      </td>

                      <td className="contracts-money">
                        {formatMoney(
                          contract.monthlyRent
                        )}
                      </td>

                      <td>
                        {formatMoney(contract.deposit)}
                      </td>

                      <td>
                        {formatDate(contract.startDate)}
                      </td>

                      <td>
                        {formatDate(contract.endDate)}
                      </td>

                      <td>
                        <span
                          className={`contracts-badge ${contract.status}`}
                        >
                          {statusLabels[contract.status] ||
                            contract.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="contracts-detail-button"
                          onClick={() =>
                            handleOpenDetail(contract._id)
                          }
                        >
                          Chi tiết
                        </button>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="contracts-table-footer">
            Hiển thị {filteredContracts.length}/
            {contracts.length} hợp đồng
          </div>
        )}
      </div>

      {showCreate && (
        <CreateContractModal
          initialRoomId={rentalRequest?.roomId}
          initialTenantEmail={rentalRequest?.tenantEmail}
          onClose={closeCreate}
          onSuccess={handleCreateSuccess}
        />
      )}

      {selectedContractId && (
        <ContractDetailModal
          key={selectedContractId}
          contractId={selectedContractId}
          onClose={() => setSelectedContractId(null)}
          onSuccess={handleDetailSuccess}
        />
      )}
    </div>
  );
}

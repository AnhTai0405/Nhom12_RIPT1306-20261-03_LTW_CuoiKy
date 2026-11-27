import { formatCurrency } from '../../utils/format';
import { getTenantDashboard } from '../../api/tenantPortalApi';
import useTenantResource from '../../hooks/useTenantResource';
import PageState from '../../components/tenant/PageState';
import StatCard from '../../components/tenant/StatCard';
import './tenant.css';

const TenantDashboard = () => {
  const { data, loading, error, reload } = useTenantResource(getTenantDashboard);

  return (
    <section className="tenant-page" aria-labelledby="tenant-dashboard-title">
      <h1 id="tenant-dashboard-title">Tổng quan</h1>

      <PageState loading={loading} error={error} onRetry={reload}>
        {data && !data.contract && (
          <p className="tenant-empty" role="status">
            Bạn chưa có hợp đồng đang hiệu lực. Vui lòng liên hệ chủ trọ.
          </p>
        )}

        {data && (
          <div className="tenant-stats">
            <StatCard
              title="Phòng đang thuê"
              value={data.room ? `Phòng ${data.room.roomNumber}` : 'Chưa có'}
              note={data.room?.buildingId?.name}
              to={data.room ? '/tenant/room' : undefined}
            />
            <StatCard
              title="Tiền thuê hằng tháng"
              value={data.monthlyRent != null ? formatCurrency(data.monthlyRent) : 'Chưa có'}
              to={data.contract ? '/tenant/contract' : undefined}
            />
            <StatCard
              title="Hóa đơn chưa thanh toán"
              value={`${data.unpaidInvoices.count} hóa đơn`}
              note={`Tổng ${formatCurrency(data.unpaidInvoices.totalAmount)}`}
              to="/tenant/invoices"
            />
            <StatCard
              title="Yêu cầu sửa chữa đang mở"
              value={`${data.openRequests} yêu cầu`}
              to="/tenant/maintenance"
            />
          </div>
        )}
      </PageState>
    </section>
  );
};

export default TenantDashboard;
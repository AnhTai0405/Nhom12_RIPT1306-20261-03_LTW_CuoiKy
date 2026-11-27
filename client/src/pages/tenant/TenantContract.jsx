import { formatCurrency, formatDate } from '../../utils/format';
import { getTenantContract } from '../../api/tenantPortalApi';
import useTenantResource from '../../hooks/useTenantResource';
import PageState from '../../components/tenant/PageState';
import DetailList from '../../components/tenant/DetailList';
import './tenant.css';

const STATUS_LABELS = {
  pending: 'Chờ hiệu lực',
  active: 'Đang hiệu lực',
  expired: 'Đã hết hạn',
  terminated: 'Đã chấm dứt',
};

const TenantContract = () => {
  const { data: contract, loading, error, notFound, reload } = useTenantResource(getTenantContract);

  // Tên field theo model của nhóm; chỉnh ở đây nếu khác
  const rent = contract?.monthlyRent ?? contract?.rentPrice;

  return (
    <section className="tenant-page" aria-labelledby="tenant-contract-title">
      <h1 id="tenant-contract-title">Hợp đồng thuê</h1>

      <PageState
        loading={loading}
        error={error}
        notFound={notFound}
        notFoundMessage="Bạn chưa có hợp đồng đang hiệu lực."
        onRetry={reload}
      >
        {contract && (
          <DetailList
            items={[
              { label: 'Trạng thái', value: STATUS_LABELS[contract.status] ?? contract.status },
              { label: 'Ngày bắt đầu', value: formatDate(contract.startDate) },
              { label: 'Ngày kết thúc', value: formatDate(contract.endDate) },
              { label: 'Tiền thuê/tháng', value: rent != null ? formatCurrency(rent) : null },
              { label: 'Tiền cọc', value: contract.deposit != null ? formatCurrency(contract.deposit) : null },
            ]}
          />
        )}
      </PageState>
    </section>
  );
};

export default TenantContract;
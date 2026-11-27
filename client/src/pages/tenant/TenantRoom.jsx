import { formatCurrency, getFirstImageUrl } from '../../utils/format';
import { getTenantRoom } from '../../api/tenantPortalApi';
import useTenantResource from '../../hooks/useTenantResource';
import PageState from '../../components/tenant/PageState';
import DetailList from '../../components/tenant/DetailList';
import './tenant.css';

const TenantRoom = () => {
  const { data: room, loading, error, notFound, reload } = useTenantResource(getTenantRoom);
  const imageUrl = room ? getFirstImageUrl(room.images) : '';
  const building = room?.buildingId;

  return (
    <section className="tenant-page" aria-labelledby="tenant-room-title">
      <h1 id="tenant-room-title">Phòng của tôi</h1>

      <PageState
        loading={loading}
        error={error}
        notFound={notFound}
        notFoundMessage="Bạn chưa có phòng đang thuê."
        onRetry={reload}
      >
        {room && (
          <>
            {imageUrl && (
              <img className="tenant-room__image" src={imageUrl} alt={`Phòng ${room.roomNumber}`} />
            )}
            <DetailList
              items={[
                { label: 'Số phòng', value: room.roomNumber },
                { label: 'Dãy trọ', value: building?.name },
                { label: 'Địa chỉ', value: building?.address },
                { label: 'Giá thuê', value: formatCurrency(room.price) },
                { label: 'Diện tích', value: room.area != null ? `${room.area} m²` : null },
                { label: 'Tầng', value: room.floor },
                { label: 'Số người tối đa', value: room.maxOccupants },
                {
                  label: 'Giá điện',
                  value: building?.electricityPrice != null ? `${formatCurrency(building.electricityPrice)}/kWh` : null,
                },
                {
                  label: 'Giá nước',
                  value: building?.waterPrice != null ? `${formatCurrency(building.waterPrice)}/m³` : null,
                },
                {
                  label: 'Phí dịch vụ',
                  value: building?.serviceFee != null ? formatCurrency(building.serviceFee) : null,
                },
              ]}
            />
            {room.description && <p>{room.description}</p>}
          </>
        )}
      </PageState>
    </section>
  );
};

export default TenantRoom;
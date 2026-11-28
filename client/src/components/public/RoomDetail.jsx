import { formatCurrency } from '../../utils/format';

const RoomDetail = ({ room }) => {
  const { roomNumber, price, area, floor, maxOccupants, description, buildingId } = room;

  return (
    <section className="room-detail__info" aria-labelledby="room-title">
      <h1 id="room-title">Phòng {roomNumber}</h1>
      {buildingId?.name && <p className="room-detail__building">{buildingId.name}</p>}
      {buildingId?.address && <p className="room-detail__address">{buildingId.address}</p>}

      <p className="room-detail__price">{formatCurrency(price)}/tháng</p>

      <dl className="room-detail__specs">
        <div>
          <dt>Diện tích</dt>
          <dd>{area} m²</dd>
        </div>
        {floor !== undefined && (
          <div>
            <dt>Tầng</dt>
            <dd>{floor}</dd>
          </div>
        )}
        {maxOccupants !== undefined && (
          <div>
            <dt>Số người tối đa</dt>
            <dd>{maxOccupants}</dd>
          </div>
        )}
      </dl>

      <h2>Mô tả</h2>
      <p>{description || 'Chủ trọ chưa cập nhật mô tả.'}</p>
    </section>
  );
};

export default RoomDetail;
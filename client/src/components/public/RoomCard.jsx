import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { formatCurrency, getFirstImageUrl } from "../../utils/format";
import "./RoomCard.css";

const RoomCard = ({ room }) => {
  const {
    _id,
    roomNumber,
    price,
    area,
    floor,
    maxOccupants,
    images,
    buildingId,
  } = room;

  const location = useLocation();
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getFirstImageUrl(images);
  const showImage = imageUrl && !imageFailed;
  const buildingName = buildingId?.name;

  const detailPath = location.pathname.startsWith("/tenant/")
    ? `/tenant/find-room/${_id}`
    : `/rooms/${_id}`;

  return (
    <article className="room-card">
      <div className="room-card__media">
        {showImage ? (
          <img
            src={imageUrl}
            alt={`Phòng ${roomNumber}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            className="room-card__placeholder"
            aria-hidden="true"
          >
            Chưa có ảnh
          </div>
        )}
      </div>

      <div className="room-card__body">
        <h3 className="room-card__title">
          Phòng {roomNumber}
        </h3>

        {buildingName && (
          <p className="room-card__building">{buildingName}</p>
        )}

        <p className="room-card__price">
          {formatCurrency(price)}/tháng
        </p>

        <ul className="room-card__meta">
          <li>{area} m²</li>
          {floor !== undefined && <li>Tầng {floor}</li>}
          {maxOccupants !== undefined && (
            <li>Tối đa {maxOccupants} người</li>
          )}
        </ul>

        <Link to={detailPath} className="room-card__link">
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
};

export default RoomCard;
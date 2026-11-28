import { useMemo, useState } from 'react';
import { getImageUrls } from '../../utils/format';

const RoomGallery = ({ images, alt }) => {
  const urls = useMemo(() => getImageUrls(images), [images]);
  const [selected, setSelected] = useState(0);

  if (urls.length === 0) {
    return <div className="room-gallery__placeholder">Chưa có ảnh</div>;
  }

  const currentUrl = urls[selected] ?? urls[0];

  return (
    <div className="room-gallery">
      <img className="room-gallery__main" src={currentUrl} alt={alt} />

      {urls.length > 1 && (
        <ul className="room-gallery__thumbs">
          {urls.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Xem ảnh ${index + 1}`}
                aria-pressed={index === selected}
              >
                <img src={url} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RoomGallery;
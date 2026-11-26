import { getImageUrls } from '../../utils/format';

const RequestImages = ({ images, title }) => {
  const urls = getImageUrls(images);
  if (urls.length === 0) return null;

  return (
    <ul className="mt-images">
      {urls.map((url, index) => (
        <li key={url}>
          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Mở ảnh ${index + 1} của yêu cầu ${title}`}>
            <img src={url} alt={`Ảnh ${index + 1}: ${title}`} loading="lazy" />
          </a>
        </li>
      ))}
    </ul>
  );
};

export default RequestImages;
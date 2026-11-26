import { Link } from 'react-router-dom';

const StatCard = ({ title, value, note, to }) => (
  <article className="tenant-stat">
    <h2>{title}</h2>
    <p className="tenant-stat__value">{value}</p>
    {note && <p className="tenant-stat__note">{note}</p>}
    {to && <Link to={to}>Xem chi tiết</Link>}
  </article>
);

export default StatCard;
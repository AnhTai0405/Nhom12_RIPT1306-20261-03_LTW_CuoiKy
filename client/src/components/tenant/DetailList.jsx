const DetailList = ({ items }) => (
  <dl className="tenant-details">
    {items.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value ?? 'Chưa cập nhật'}</dd>
      </div>
    ))}
  </dl>
);

export default DetailList;
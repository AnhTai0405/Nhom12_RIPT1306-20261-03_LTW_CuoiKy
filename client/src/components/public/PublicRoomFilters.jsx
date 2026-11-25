import './PublicRoomFilters.css';

const NUMBER_FIELDS = [
  { name: 'minPrice', label: 'Giá tối thiểu (VND)', step: 100000 },
  { name: 'maxPrice', label: 'Giá tối đa (VND)', step: 100000 },
  { name: 'minArea', label: 'Diện tích tối thiểu (m²)', step: 1 },
  { name: 'maxArea', label: 'Diện tích tối đa (m²)', step: 1 },
];

const PublicRoomFilters = ({ values, errors, canReset, onChange, onReset }) => {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange(name, value);
  };

  return (
    <form
      className="room-filters"
      role="search"
      aria-label="Tìm và lọc phòng"
      onSubmit={(event) => event.preventDefault()}
      noValidate
    >
      <div className="room-filters__field room-filters__field--wide">
        <label htmlFor="filter-q">Tìm theo số phòng hoặc mô tả</label>
        <input
          id="filter-q"
          name="q"
          type="search"
          value={values.q}
          onChange={handleChange}
          placeholder="Ví dụ: P101, ban công"
          aria-invalid={Boolean(errors.q)}
          aria-describedby={errors.q ? 'filter-q-error' : undefined}
        />
        {errors.q && (
          <p id="filter-q-error" className="room-filters__error" role="alert">
            {errors.q}
          </p>
        )}
      </div>

      {NUMBER_FIELDS.map(({ name, label, step }) => (
        <div className="room-filters__field" key={name}>
          <label htmlFor={`filter-${name}`}>{label}</label>
          <input
            id={`filter-${name}`}
            name={name}
            type="number"
            min="0"
            step={step}
            inputMode="numeric"
            value={values[name]}
            onChange={handleChange}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `filter-${name}-error` : undefined}
          />
          {errors[name] && (
            <p id={`filter-${name}-error`} className="room-filters__error" role="alert">
              {errors[name]}
            </p>
          )}
        </div>
      ))}

      <div className="room-filters__actions">
        <button type="button" onClick={onReset} disabled={!canReset}>
          Xóa bộ lọc
        </button>
      </div>
    </form>
  );
};

export default PublicRoomFilters;
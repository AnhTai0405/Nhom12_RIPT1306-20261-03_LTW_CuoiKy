const PageState = ({ loading, error, notFound, notFoundMessage, onRetry, children }) => {
  if (loading) return <p role="status">Đang tải...</p>;

  if (notFound) {
    return (
      <div className="tenant-empty" role="status">
        <p>{notFoundMessage}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tenant-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry}>
            Thử lại
          </button>
        )}
      </div>
    );
  }

  return children;
};

export default PageState;
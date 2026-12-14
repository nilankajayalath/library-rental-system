export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total, hasPrevPage, hasNextPage } = pagination;

  return (
    <div className="pagination">
      <button
        type="button"
        className="btn"
        disabled={!hasPrevPage}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span className="muted">
        Page {page} of {totalPages} ({total} books)
      </span>

      <button
        type="button"
        className="btn"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import BookCard from '../components/BookCard';
import Pagination from '../components/Pagination';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const category = searchParams.get('category') || 'all';
  const format = searchParams.get('format') || 'all';
  const availability = searchParams.get('availability') || 'all';
  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;

  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    const activeSearch = searchParams.get('search') || '';
    if (activeSearch) params.set('search', activeSearch);
    if (category !== 'all') params.set('category', category);
    if (format !== 'all') params.set('format', format);
    params.set('availability', availability);
    params.set('page', String(page));
    params.set('limit', String(limit));

    apiRequest(`/api/books?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setBooks(data.books || []);
        setPagination(data.pagination || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams, category, format, availability, page, limit]);

  function updateFilters(updates) {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === 'all') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!('page' in updates)) {
      next.set('page', '1');
    }
    if (!next.get('limit')) {
      next.set('limit', String(limit));
    }
    setSearchParams(next);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateFilters({ search: searchInput.trim() });
  }

  function handleReset() {
    setSearchInput('');
    setSearchParams({ page: '1', limit: '10' });
  }

  return (
    <section>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: '0 0 4px' }}>Book Catalog</h1>
        <p className="muted" style={{ margin: 0 }}>
          Search and filter available books, then add copies to your rental cart.
        </p>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <div>
          <label htmlFor="search-input">Search (title, author, description)</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              id="search-input"
              type="text"
              placeholder="e.g. Clean Code, Orwell, distributed..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="category-filter">Category</label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => updateFilters({ category: e.target.value })}
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="format-filter">Format</label>
          <select
            id="format-filter"
            value={format}
            onChange={(e) => updateFilters({ format: e.target.value })}
          >
            <option value="all">All Formats</option>
            {FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="availability-filter">Availability</label>
          <select
            id="availability-filter"
            value={availability}
            onChange={(e) => updateFilters({ availability: e.target.value })}
          >
            <option value="all">All Books</option>
            <option value="available">Available Only</option>
          </select>
        </div>

        <div>
          <button type="button" className="btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading books...</p>
      ) : books.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>No books matched your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="books-grid">
            {books.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => updateFilters({ page: nextPage })}
          />
        </>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCoverSrc } from '../api/client';
import { useCart } from '../context/CartContext';

export default function BookCard({ book }) {
  const { addToCart } = useCart();
  const [selectedFormat, setSelectedFormat] = useState(book.formats?.[0] || '');
  const [statusMsg, setStatusMsg] = useState(null);
  const [adding, setAdding] = useState(false);

  const inStock = book.availableCopies > 0;

  async function handleQuickAdd() {
    setStatusMsg(null);
    setAdding(true);
    try {
      await addToCart(book, selectedFormat, 1);
      setStatusMsg({ type: 'success', text: `Added (${selectedFormat})` });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="card">
      <Link to={`/books/${book._id}`}>
        <img
          src={getCoverSrc(book.coverUrl)}
          alt={book.title}
          className="book-cover"
          loading="lazy"
        />
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <span className="badge">{book.category}</span>
        <span className={`badge ${inStock ? 'badge-ok' : 'badge-out'}`}>
          {inStock ? `${book.availableCopies} available` : 'Out of stock'}
        </span>
      </div>

      <div>
        <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>
          <Link to={`/books/${book._id}`}>{book.title}</Link>
        </h3>
        <div className="muted">by {book.author}</div>
      </div>

      <div className="muted" style={{ fontSize: '0.8rem' }}>
        Formats: {book.formats.join(', ')}
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {book.formats.length > 1 ? (
          <select
            aria-label={`Select format for ${book.title}`}
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            disabled={!inStock}
          >
            {book.formats.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        ) : null}

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={!inStock || adding}
            onClick={handleQuickAdd}
          >
            {adding ? 'Adding...' : inStock ? 'Add to Cart' : 'Unavailable'}
          </button>
          <Link to={`/books/${book._id}`} className="btn">
            Details
          </Link>
        </div>

        {statusMsg && (
          <div
            style={{
              fontSize: '0.8rem',
              color: statusMsg.type === 'error' ? '#b91c1c' : '#15803d',
            }}
          >
            {statusMsg.text}
          </div>
        )}
      </div>
    </article>
  );
}

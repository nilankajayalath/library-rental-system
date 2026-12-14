import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, getCoverSrc } from '../api/client';
import { useCart } from '../context/CartContext';

export default function BookDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiRequest(`/api/books/${id}`)
      .then((data) => {
        if (!active) return;
        setBook(data.book);
        setSelectedFormat(data.book.formats?.[0] || '');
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
  }, [id]);

  async function handleAddToCart(e) {
    e.preventDefault();
    setFeedback(null);
    setAdding(true);
    try {
      await addToCart(book, selectedFormat, quantity);
      setFeedback({
        type: 'success',
        text: `Added ${quantity} x "${book.title}" (${selectedFormat}) to your rental cart.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <p className="muted">Loading book details...</p>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!book) return <p>Book not found.</p>;

  const inStock = book.availableCopies > 0;

  return (
    <section>
      <div style={{ marginBottom: 14 }}>
        <Link to="/">&larr; Back to Catalog</Link>
      </div>

      <div className="detail-layout">
        <div>
          <img
            src={getCoverSrc(book.coverUrl)}
            alt={book.title}
            style={{
              width: '100%',
              borderRadius: 8,
              border: '1px solid #e2e8f0',
              background: '#e2e8f0',
            }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <span className="badge">{book.category}</span>
            <span className={`badge ${inStock ? 'badge-ok' : 'badge-out'}`}>
              {inStock ? `${book.availableCopies} copies available` : 'Out of stock'}
            </span>
          </div>

          <h1 style={{ margin: '0 0 6px' }}>{book.title}</h1>
          <p className="muted" style={{ margin: '0 0 16px', fontSize: '1rem' }}>
            by <strong>{book.author}</strong>
          </p>

          <p style={{ marginBottom: 20 }}>{book.description}</p>

          <p className="muted" style={{ marginBottom: 16 }}>
            Available Formats: <strong>{book.formats.join(', ')}</strong>
          </p>

          {feedback && (
            <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}>
              {feedback.text}{' '}
              {feedback.type === 'success' && <Link to="/cart">View Cart</Link>}
            </div>
          )}

          <form
            onSubmit={handleAddToCart}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'flex-end',
              paddingTop: 12,
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <div style={{ minWidth: 160 }}>
              <label htmlFor="detail-format">Format</label>
              <select
                id="detail-format"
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
            </div>

            <div style={{ width: 90 }}>
              <label htmlFor="detail-qty">Quantity</label>
              <input
                id="detail-qty"
                type="number"
                min={1}
                max={Math.max(1, book.availableCopies)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                disabled={!inStock}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!inStock || adding}
            >
              {adding ? 'Adding...' : inStock ? 'Add to Rental Cart' : 'Out of Stock'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

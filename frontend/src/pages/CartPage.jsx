import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, getCoverSrc } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { user } = useAuth();
  const {
    items,
    totalItems,
    cartLoading,
    updateQuantity,
    removeItem,
    clearCart,
    resetLocalCartAfterCheckout,
  } = useCart();
  const navigate = useNavigate();

  const [flatFee, setFlatFee] = useState(5);
  const [rentalDays, setRentalDays] = useState(14);
  const [error, setError] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState(null);

  useEffect(() => {
    apiRequest('/api/health')
      .then((data) => {
        if (data.flatRentalFee) setFlatFee(data.flatRentalFee);
        if (data.rentalDays) setRentalDays(data.rentalDays);
      })
      .catch(() => {});
  }, []);

  async function handleQtyChange(bookId, format, nextQty) {
    setError('');
    try {
      await updateQuantity(bookId, format, nextQty);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(bookId, format) {
    setError('');
    try {
      await removeItem(bookId, format);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCheckout() {
    if (!user) {
      navigate('/login?redirect=/cart');
      return;
    }

    setError('');
    setCheckingOut(true);
    try {
      const data = await apiRequest('/api/orders/checkout', { method: 'POST' });
      resetLocalCartAfterCheckout();
      setCheckoutResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingOut(false);
    }
  }

  if (checkoutResult) {
    const { order, emailStatus } = checkoutResult;
    return (
      <section className="card" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="alert alert-success" style={{ marginBottom: 8 }}>
          Rental order confirmed! Order ID: <strong>{order._id}</strong>
        </div>

        <p style={{ margin: '4px 0' }}>
          <strong>Order Date:</strong> {new Date(order.orderDate).toLocaleDateString()}
        </p>
        <p style={{ margin: '4px 0 12px' }}>
          <strong>Due Date ({rentalDays} days):</strong>{' '}
          {new Date(order.dueDate).toLocaleDateString()}
        </p>

        <table className="table" style={{ marginBottom: 14 }}>
          <thead>
            <tr>
              <th>Book</th>
              <th>Format</th>
              <th>Qty</th>
              <th>Fee</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={`${item.book}-${item.format}-${idx}`}>
                <td>{item.title}</td>
                <td>{item.format}</td>
                <td>{item.quantity}</td>
                <td>${(item.feePerBook * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ fontSize: '1.05rem', fontWeight: 700 }}>
          Total Rental Fee: ${order.totalFee.toFixed(2)}
        </p>

        {emailStatus && (
          <div className={`alert ${emailStatus.sent ? 'alert-info' : 'alert-error'}`}>
            {emailStatus.sent ? (
              <>
                Confirmation email sent via Nodemailer ({emailStatus.mode}).
                {emailStatus.previewUrl && (
                  <>
                    {' '}
                    <a href={emailStatus.previewUrl} target="_blank" rel="noreferrer">
                      Open Email Preview (Ethereal)
                    </a>
                  </>
                )}
              </>
            ) : (
              <>Order saved, but email could not be sent: {emailStatus.error}</>
            )}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/orders" className="btn btn-primary">
            View My Rentals
          </Link>
          <Link to="/" className="btn">
            Back to Catalog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 style={{ marginTop: 0 }}>Rental Cart</h1>

      {!user && items.length > 0 && (
        <div className="alert alert-info">
          Shopping as a guest. <Link to="/login?redirect=/cart">Log in</Link> or{' '}
          <Link to="/register?redirect=/cart">create an account</Link> to save your cart and
          checkout.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {cartLoading ? (
        <p className="muted">Loading cart...</p>
      ) : items.length === 0 ? (
        <div className="card">
          <p style={{ margin: '0 0 10px' }}>Your rental cart is empty.</p>
          <div>
            <Link to="/" className="btn btn-primary">
              Browse Books
            </Link>
          </div>
        </div>
      ) : (
        <>
          <table className="table" style={{ marginBottom: 16 }}>
            <thead>
              <tr>
                <th>Book</th>
                <th>Format</th>
                <th>Quantity</th>
                <th>Fee (${flatFee}/book)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={`${item.book._id}-${item.format}`}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={getCoverSrc(item.book.coverUrl)}
                        alt={item.book.title}
                        style={{ width: 42, height: 58, objectFit: 'cover', borderRadius: 4 }}
                      />
                      <div>
                        <Link to={`/books/${item.book._id}`}>
                          <strong>{item.book.title}</strong>
                        </Link>
                        <div className="muted">{item.book.author}</div>
                      </div>
                    </div>
                  </td>
                  <td>{item.format}</td>
                  <td>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          handleQtyChange(item.book._id, item.format, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="btn"
                        onClick={() =>
                          handleQtyChange(item.book._id, item.format, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td>${(item.quantity * flatFee).toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleRemove(item.book._id, item.format)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            className="card"
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div>
                <strong>Total Books:</strong> {totalItems}
              </div>
              <div>
                <strong>Total Rental Fee:</strong> ${(totalItems * flatFee).toFixed(2)} (Flat $
                {flatFee.toFixed(2)} per book, {rentalDays}-day rental)
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn" onClick={clearCart}>
                Clear Cart
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={checkingOut}
                onClick={handleCheckout}
              >
                {checkingOut
                  ? 'Processing Checkout...'
                  : user
                    ? 'Complete Rental Checkout'
                    : 'Login to Checkout'}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

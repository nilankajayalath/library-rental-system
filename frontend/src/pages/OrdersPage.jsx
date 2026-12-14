import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/orders/my')
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1 style={{ marginTop: 0 }}>My Rental Orders</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading rental history...</p>
      ) : orders.length === 0 ? (
        <div className="card">
          <p style={{ margin: '0 0 10px' }}>You haven&apos;t rented any books yet.</p>
          <div>
            <Link to="/" className="btn btn-primary">
              Browse Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => (
            <article key={order._id} className="card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: 8,
                }}
              >
                <div>
                  <strong>Order ID:</strong> {order._id}
                </div>
                <div className="muted">
                  Rented: {new Date(order.orderDate).toLocaleDateString()} | Due:{' '}
                  <strong>{new Date(order.dueDate).toLocaleDateString()}</strong>
                </div>
              </div>

              <table className="table">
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
                      <td>
                        <Link to={`/books/${item.book}`}>{item.title}</Link>
                      </td>
                      <td>{item.format}</td>
                      <td>{item.quantity}</td>
                      <td>${(item.feePerBook * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ textAlign: 'right', fontWeight: 700 }}>
                Total Rental Fee: ${order.totalFee.toFixed(2)}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

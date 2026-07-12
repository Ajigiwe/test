import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrder } from '../api.js';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrder(id)
      .then(setOrder)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="muted">Loading order...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h1>Thank you!</h1>
      <p className="muted">Order #{order.id} placed successfully.</p>
      <div className="checkout-summary">
        <h3>Items</h3>
        {order.items.map((i) => (
          <div className="summary-row" key={i.id}>
            <span>
              {i.name} x{i.quantity}
            </span>
            <span>${(i.price * i.quantity).toFixed(2)}</span>
          </div>
        ))}
        {order.discount > 0 && (
          <div className="summary-row">
            <span>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</span>
            <span>-${Number(order.discount).toFixed(2)}</span>
          </div>
        )}
        <div className="summary-row total">
          <span>Total</span>
          <span>${Number(order.total).toFixed(2)}</span>
        </div>
      </div>
      <Link to="/" className="btn">
        Continue shopping
      </Link>
    </section>
  );
}

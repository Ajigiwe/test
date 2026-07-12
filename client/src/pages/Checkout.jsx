import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { placeOrder, validateCoupon } from '../api.js';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user ? user.name : '',
    email: user ? user.email : '',
  });
  const [coupon, setCoupon] = useState('');
  const [couponInfo, setCouponInfo] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const applyCoupon = async () => {
    setCouponError('');
    setCouponInfo(null);
    if (!coupon) return;
    try {
      const info = await validateCoupon(coupon);
      setCouponInfo(info);
    } catch (err) {
      setCouponError(err.message);
    }
  };

  const discount =
    couponInfo && couponInfo.type === 'percent'
      ? total * (couponInfo.value / 100)
      : couponInfo
      ? Math.min(couponInfo.value, total)
      : 0;
  const grandTotal = Math.max(0, total - discount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setPlacing(true);
    setError('');
    try {
      const order = await placeOrder({
        customer_name: form.name,
        customer_email: form.email,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        coupon_code: couponInfo ? couponInfo.code : null,
      });
      clear();
      navigate(`/order/${order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0 && !placing) {
    return (
      <section>
        <h1>Checkout</h1>
        <p className="muted">Your cart is empty.</p>
        <Link to="/" className="btn">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <form onSubmit={handleSubmit} className="checkout-form">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>

          <div className="coupon-row">
            <input
              placeholder="Coupon code (try SAVE10)"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
            />
            <button type="button" className="btn-ghost" onClick={applyCoupon}>
              Apply
            </button>
          </div>
          {couponInfo && (
            <p className="muted">
              Applied {couponInfo.code} (
              {couponInfo.type === 'percent'
                ? `${couponInfo.value}% off`
                : `$${couponInfo.value} off`}
              )
            </p>
          )}
          {couponError && <p className="error">{couponError}</p>}
          {error && <p className="error">{error}</p>}

          <button className="btn" type="submit" disabled={placing}>
            {placing ? 'Placing order...' : `Pay $${grandTotal.toFixed(2)} (demo)`}
          </button>
          <p className="muted">
            {isAuth ? 'Order will be saved to your account.' : 'This is a demo. No real payment is processed.'}
          </p>
        </form>

        <aside className="checkout-summary">
          <h3>Order summary</h3>
          {items.map((i) => (
            <div className="summary-row" key={i.id}>
              <span>
                {i.name} x{i.quantity}
              </span>
              <span>${(i.price * i.quantity).toFixed(2)}</span>
            </div>
          ))}
          {discount > 0 && (
            <div className="summary-row">
              <span>Discount</span>
              <span>-${discount.toFixed(2)}</span>
            </div>
          )}
          <div className="summary-row total">
            <span>Total</span>
            <span>${grandTotal.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}

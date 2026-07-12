import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Account() {
  const { isAuth, user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuth) return;
    getOrders()
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [isAuth]);

  if (!isAuth) {
    return (
      <section className="auth">
        <h1>My Account</h1>
        <p className="muted">Please log in to view your orders.</p>
        <Link to="/login" className="btn">
          Login
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className="account-head">
        <h1>My Account</h1>
        <button className="btn-ghost" onClick={logout}>
          Logout
        </button>
      </div>
      <p className="muted">
        {user.name} &lt;{user.email}&gt;
      </p>

      <h2>Order History</h2>
      {loading && <p className="muted">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && orders.length === 0 && <p className="muted">No orders yet.</p>}

      <div className="order-list">
        {orders.map((o) => (
          <Link to={`/order/${o.id}`} key={o.id} className="order-card">
            <div>
              <strong>Order #{o.id}</strong>
              <div className="muted">
                {new Date(o.created_at).toLocaleDateString()}
              </div>
            </div>
            <div className="muted">
              {o.items ? `${o.items.length} item(s)` : ''}
              {o.coupon_code && ` · coupon ${o.coupon_code}`}
            </div>
            <div className="price">${Number(o.total).toFixed(2)}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

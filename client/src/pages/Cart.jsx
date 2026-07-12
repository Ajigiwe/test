import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { items, updateQuantity, removeItem, total, clear } = useCart();

  if (items.length === 0) {
    return (
      <section>
        <h1>Your Cart</h1>
        <p className="muted">Your cart is empty.</p>
        <Link to="/" className="btn">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Your Cart</h1>
      <div className="cart-list">
        {items.map((item) => (
          <div className="cart-row" key={item.id}>
            <img src={item.image} alt={item.name} className="thumb" />
            <div className="cart-info">
              <strong>{item.name}</strong>
              <div className="muted">${Number(item.price).toFixed(2)} each</div>
            </div>
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
            />
            <div className="cart-line-total">
              ${(item.price * item.quantity).toFixed(2)}
            </div>
            <button className="btn-ghost" onClick={() => removeItem(item.id)}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <div className="total">Total: ${total.toFixed(2)}</div>
        <div className="cart-actions">
          <button className="btn-ghost" onClick={clear}>
            Clear cart
          </button>
          <Link to="/checkout" className="btn">
            Checkout
          </Link>
        </div>
      </div>
    </section>
  );
}

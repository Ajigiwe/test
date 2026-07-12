import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { count } = useCart();
  const { user, isAuth, logout } = useAuth();
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          ShopDemo
        </Link>
        <nav className="nav-links">
          <Link to="/">Shop</Link>
          {isAuth ? (
            <>
              <Link to="/account">{user.name}</Link>
              <button className="link-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
          <Link to="/cart" className="cart-link">
            Cart{count > 0 && <span className="badge">{count}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}

import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          BookRent Library
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Catalog
          </NavLink>
          <NavLink
            to="/add-book"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Add Book
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Cart ({totalItems})
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                My Rentals
              </NavLink>
              <span className="nav-user">{user.name}</span>
              <button type="button" className="btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

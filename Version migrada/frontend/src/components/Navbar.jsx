import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import CartDropdown from './CartDropdown';
import './Navbar.css';

function Navbar() {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const { cartOpen, setCartOpen, getTotalItems } = useContext(CartContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const role = (user?.role || user?.rol || '').toString().toUpperCase();
  const isAdmin = role === 'ADMIN';
  const isDependiente = role === 'DEPENDIENTE' || role === 'STAFF';
  const dashboardPath = isAdmin ? '/dashboard' : '/dependiente';

  // Minimal navbar for admins and dependientes: compact with dashboard link and logout
  if (isAdmin || isDependiente) {
    const dashboardPath = isAdmin ? '/dashboard' : '/dependiente';
    return (
      <nav className="navbar container-fluid navbar-admin-minimal">
        <div className="container">
          <div className="navbar-container">
            <Link to={dashboardPath} className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
              <span className="logo-icon">☕</span>
              <span className="logo-text">El Portal de Ani</span>
            </Link>

            <div className="admin-actions">
              <div className="user-badge compact">
                <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</div>
                <div className="user-info">
                  <div className="user-name">{user?.username}</div>
                </div>
              </div>
              <Link to={dashboardPath} className="btn-dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link>
              <button onClick={handleLogout} className="btn-logout minimal">Cerrar Sesión</button>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar container-fluid">
      <div className="container">
        <div className="navbar-container">
          {/* Logo - admins go to dashboard, others to home */}
          <Link to={isAdmin ? "/dashboard" : "/"} className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
            <span className="logo-icon">☕</span>
            <span className="logo-text">El Portal de Ani</span>
          </Link>

          {/* Menu toggle button (mobile) */}
          <button 
            className={`navbar-toggle ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Menu */}
          <ul className={`navbar-menu ${mobileMenuOpen ? 'active' : ''}`}>
            {/* If admin, show only dashboard link */}
            {isAdmin ? (
              <>
                <li><Link to="/dashboard" className="navbar-link admin-link" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link></li>
                <li>
                  <div className="user-badge">
                    <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'A'}</div>
                    <div className="user-info">
                      <div className="user-name">{user?.username}</div>
                      <div className="user-role">Admin</div>
                    </div>
                  </div>
                </li>
                <li>
                  <button onClick={handleLogout} className="btn-logout">
                    Cerrar Sesión
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/menu" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>Menú</Link></li>
                <li><Link to="/pedidos" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>Pedidos</Link></li>
                {isAuthenticated && (
                  <li><Link to="/my-reservations" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>Reservaciones</Link></li>
                )}

                {isAuthenticated ? (
                  <>
                    <li><Link to="/perfil" className="navbar-link" onClick={() => setMobileMenuOpen(false)}>Perfil</Link></li>
                    {(isDependiente) && (
                      <li><Link to={dashboardPath} className="btn-dashboard" onClick={() => setMobileMenuOpen(false)}>Dashboard</Link></li>
                    )}
                    <li>
                      <div className="user-badge">
                        <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</div>
                        <div className="user-info">
                          <div className="user-name">{user?.username}</div>
                          <div className="user-role">{user?.role === 'DEPENDIENTE' ? 'Staff' : 'User'}</div>
                        </div>
                      </div>
                    </li>
                    <li>
                      <button onClick={handleLogout} className="btn-logout">
                        Cerrar Sesión
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" className="btn-login" onClick={() => setMobileMenuOpen(false)}>Iniciar Sesión</Link></li>
                    <li><Link to="/register" className="btn-register" onClick={() => setMobileMenuOpen(false)}>Registrarse</Link></li>
                  </>
                )}
              </>
            )}
          </ul>

          {/* Carrito: ocultar para admin */}
          {!isAdmin && (
            <div className="navbar-cart-container">
              <button 
                className="navbar-cart-btn"
                onClick={() => setCartOpen(!cartOpen)}
              >
                🛒
                {getTotalItems() > 0 && (
                  <span className="cart-badge">{getTotalItems()}</span>
                )}
              </button>
              {cartOpen && <CartDropdown />}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

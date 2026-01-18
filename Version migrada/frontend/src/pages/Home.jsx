import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <section className="hero-section container-fluid">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">☕ Bienvenido a El Portal de Ani</h1>
          <p className="hero-subtitle">
            Tu cafetería favorita, ahora más cerca que nunca
          </p>
          <p className="hero-description">
            Disfruta de nuestro exquisito café, deliciosos postres y un ambiente acogedor.
            Pide a domicilio o reserva tu mesa.
          </p>
          
          {!isAuthenticated ? (
            <div className="hero-buttons">
              <Link to="/register" className="btn-hero primary">
                Crear Cuenta
              </Link>
              <Link to="/login" className="btn-hero secondary">
                Iniciar Sesión
              </Link>
            </div>
          ) : (
            <div className="hero-buttons">
              <Link to="/menu" className="btn-hero primary">
                Ver Menú
              </Link>
              <Link to="/pedidos" className="btn-hero secondary">
                Hacer Pedido
              </Link>
            </div>
          )}
          </div>
        </div>
      </section>

      <section className="menu-preview container-fluid">
        <div className="container">
          <h2 className="section-title">Nuestras Especialidades</h2>
        <div className="menu-items">
          <div className="menu-item">
            <div className="menu-item-icon">☕</div>
            <h3>Café Espresso</h3>
            <p>El clásico que nunca falla</p>
          </div>
          <div className="menu-item">
            <div className="menu-item-icon">🥐</div>
            <h3>Croissants Frescos</h3>
            <p>Recién horneados cada mañana</p>
          </div>
          <div className="menu-item">
            <div className="menu-item-icon">🍰</div>
            <h3>Postres Artesanales</h3>
            <p>Hechos con amor y dedicación</p>
          </div>
        </div>
        <Link to="/menu" className="btn-view-menu">
          Ver Menú Completo →
        </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;

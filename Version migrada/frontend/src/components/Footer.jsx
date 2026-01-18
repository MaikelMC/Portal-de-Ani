import './Footer.css';

function Footer() {
  return (
    <footer className="footer container-fluid">
      <div className="container">
        <div className="footer-content">
        <div className="footer-section">
          <h3>☕ El Portal de Ani</h3>
          <p>Tu cafetería de confianza</p>
        </div>
        
        <div className="footer-section">
          <h4>Contacto</h4>
          <p>📞 Teléfono: +53 5555-5555</p>
          <p>📧 Email: info@portaldeani.com</p>
          <p>📍 Dirección: La Habana, Cuba</p>
        </div>
        
        <div className="footer-section">
          <h4>Horario</h4>
          <p>Lunes - Viernes: 7:00 AM - 8:00 PM</p>
          <p>Sábado - Domingo: 8:00 AM - 10:00 PM</p>
        </div>
        
        <div className="footer-section">
          <h4>Síguenos</h4>
          <div className="social-links">
            <a href="#" className="social-link">Facebook</a>
            <a href="#" className="social-link">Instagram</a>
            <a href="#" className="social-link">Twitter</a>
          </div>
        </div>
        </div>
      
        <div className="footer-bottom">
          <p>© 2026 El Portal de Ani - Todos los derechos reservados</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

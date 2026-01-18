import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import NotificationContainer from './components/NotificationContainer';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { useScrollToTop } from './hooks/useScrollToTop';
import AdminDashboard from './pages/AdminDashboard';
import DependienteDashboard from './pages/DependienteDashboard';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Menu from './pages/Menu';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import MyOrders from './pages/MyOrders';
import ReservationForm from './pages/ReservationForm';
import MyReservations from './pages/MyReservations';
import './App.css';

// Componente auxiliar para manejar scroll - debe estar dentro de Router
function ScrollToTopComponent() {
  useScrollToTop();
  return null;
}

function AppContent() {
  const location = useLocation();

  // Effect adicional como refuerzo para resetear scroll
  useEffect(() => {
    // Ejecutar scroll reset múltiples veces con diferentes delays
    const scrollReset = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.documentElement.scrollLeft = 0;
      document.body.scrollTop = 0;
      document.body.scrollLeft = 0;
    };

    // Inmediato
    scrollReset();
    
    // Con microtask
    Promise.resolve().then(scrollReset);
    
    // Con requestAnimationFrame
    requestAnimationFrame(scrollReset);
    requestAnimationFrame(() => requestAnimationFrame(scrollReset));
    
    // Con setTimeout como último recurso
    setTimeout(scrollReset, 50);
    setTimeout(scrollReset, 100);
  }, [location.pathname]);

  return (
    <div className="App">
      <Navbar />
      <NotificationContainer />
      <ScrollToTopComponent />
      
      <main className="main-content">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/perfil" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        
        {/* Menú de productos */}
        <Route path="/menu" element={<Menu />} />
        
        {/* Checkout y confirmación de orden */}
        <Route 
          path="/checkout" 
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/order-confirmation/:ordenId" 
          element={
            <ProtectedRoute>
              <OrderConfirmation />
            </ProtectedRoute>
          } 
        />
        
        {/* Rutas placeholder */}
        <Route 
          path="/pedidos" 
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          } 
        />
        
        {/* Sistema de Reservaciones */}
        <Route 
          path="/reserve" 
          element={
            <ProtectedRoute>
              <ReservationForm />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/my-reservations" 
          element={
            <ProtectedRoute>
              <MyReservations />
            </ProtectedRoute>
          } 
        />
        
        <Route path="/dashboard" element={
          <ProtectedRoute requiredRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/dependiente" element={
          <ProtectedRoute requiredRole="DEPENDIENTE">
            <DependienteDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </main>
      
      {/* Ocultar footer en las rutas del panel admin */}
      { !location.pathname.startsWith('/dashboard') && !location.pathname.startsWith('/dependiente') && <Footer /> }
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <AppContent />
        </Router>
        </NotificationProvider>
      </AuthProvider>
    </CartProvider>
  );
}

function PlaceholderPage({ title }) {
  return (
    <div style={{ 
      maxWidth: '800px', 
      margin: '4rem auto', 
      padding: '3rem 2rem',
      textAlign: 'center',
      background: 'white',
      borderRadius: '15px',
      boxShadow: '0 5px 20px rgba(0,0,0,0.1)'
    }}>
      <h1 style={{ color: '#8B4513', fontSize: '2.5rem', marginBottom: '1rem' }}>
        {title}
      </h1>
      <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2rem' }}>
        Esta sección estará disponible en las próximas fases
      </p>
      <div style={{ 
        padding: '1.5rem', 
        background: '#fff3cd', 
        borderRadius: '10px',
        border: '2px dashed #ffc107'
      }}>
        <p style={{ margin: 0, color: '#856404' }}>
          🚧 En construcción - Fases 5 y superiores
        </p>
      </div>
    </div>
  );
}

export default App;

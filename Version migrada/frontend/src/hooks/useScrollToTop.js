import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Hook robusto para scroll al inicio en cambio de rutas
 * Maneja timing issues y múltiples métodos de scroll
 */
export const useScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Función que ejecuta el scroll
    const scrollToTop = () => {
      // Método 1: window.scrollTo (principal)
      window.scrollTo(0, 0);
      
      // Método 2: documentElement (para algunos navegadores)
      document.documentElement.scrollTop = 0;
      document.documentElement.scrollLeft = 0;
      
      // Método 3: body (fallback)
      document.body.scrollTop = 0;
      document.body.scrollLeft = 0;
      
      // Buscar cualquier contenedor con overflow y resetear su scroll
      const scrollContainers = document.querySelectorAll('[style*="overflow"]');
      scrollContainers.forEach(container => {
        if (container.scrollTop > 0) {
          container.scrollTop = 0;
        }
      });
    };

    // Ejecutar scroll inmediatamente
    scrollToTop();
    
    // Ejecutar con requestAnimationFrame para sincronizar con navegador
    const rafId = requestAnimationFrame(() => {
      scrollToTop();
    });
    
    // Ejecutar con pequeño delay como fallback
    const timeoutId = setTimeout(() => {
      scrollToTop();
    }, 0);

    // Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
    };
  }, [pathname, search]); // Incluir search también para cambios de query params
};

export default useScrollToTop;

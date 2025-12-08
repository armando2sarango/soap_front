import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getFacturaById } from '../../store/facturas/restCalls'; // Asegúrate de que esta ruta es correcta

const VisorFacturaIframe = () => {
  const [urlFactura, setUrlFactura] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchParams] = useSearchParams();
  const idFactura = searchParams.get('id');

  useEffect(() => {
    // Limpiar URLs de objetos Blob anteriores para evitar fugas de memoria
    return () => {
      if (urlFactura && urlFactura.startsWith('blob:')) {
        URL.revokeObjectURL(urlFactura);
      }
    };
  }, [urlFactura]);

  useEffect(() => {
    if (!idFactura) {
      setError('No se proporcionó un ID de factura');
      setLoading(false);
      return;
    }

    cargarUrlFactura(idFactura);
  }, [idFactura]);

  const cargarUrlFactura = async (id) => {
    // Revoca URLs antiguas si existen
    if (urlFactura && urlFactura.startsWith('blob:')) {
      URL.revokeObjectURL(urlFactura);
      setUrlFactura('');
    }

    try {
      setLoading(true);
      
      // 1. Obtener el DTO para conseguir la URL de Supabase
      const facturaDto = await getFacturaById(parseInt(id, 10));

      if (!facturaDto || !facturaDto.UriFactura) {
        throw new Error('Factura no encontrada o URL no disponible.');
      }
      const urlSupabase = facturaDto.UriFactura;

      // 2. DESCARGAR EL CONTENIDO HTML CRUDO
      // Hacemos un fetch directo a la URL de Supabase
      const response = await fetch(urlSupabase);

      if (!response.ok) {
        throw new Error(`Error al descargar el documento (${response.status} ${response.statusText}).`);
      }
      
      // Leemos el texto (el código HTML)
      const htmlText = await response.text(); 

      // 3. CREAR UN BLOB y URL LOCAL GARANTIZADA
      // Esto asegura que el navegador lo renderice como HTML sin depender del Content-Type de Supabase.
      const blob = new Blob([htmlText], { type: 'text/html' });
      const localUrl = URL.createObjectURL(blob);
      
      // 4. USAR LA URL LOCAL EN EL IFRAME
      setUrlFactura(localUrl);
      setLoading(false);

    } catch (err) {
      console.error('Error cargando factura:', err);
      setError(err.message || 'Error al conectar con el servicio.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <h2>⏳ Cargando factura...</h2>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <div style={styles.errorIcon}>⚠️</div>
          <h1>Error</h1>
          <p>{error}</p>
          <button onClick={() => window.history.back()} style={styles.button}>
            ← Volver
          </button>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={styles.iframeContainer}>
      <iframe
        src={urlFactura}
        style={styles.iframe}
        title="Factura"
        frameBorder="0"
        sandbox="allow-same-origin allow-scripts"
      />
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  loading: {
    textAlign: 'center',
    color: 'white',
  },
  // Se usa la propiedad animation en spinner, por lo que las keyframes deben estar en un CSS global, 
  // o añadidas como el <style> en el renderizado final para que funcione correctamente.
  spinner: {
    border: '4px solid rgba(255,255,255,0.3)',
    borderTop: '4px solid white',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    animation: 'spin 1s linear infinite', 
    margin: '0 auto 20px',
  },
  error: {
    background: 'white',
    padding: '40px',
    borderRadius: '15px',
    textAlign: 'center',
    maxWidth: '500px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  errorIcon: {
    fontSize: '80px',
    marginBottom: '20px',
  },
  button: {
    marginTop: '30px',
    padding: '12px 30px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '16px',
  },
  iframeContainer: {
    width: '100%',
    height: '100vh',
    margin: 0,
    padding: 0,
  },
  iframe: {
    width: '100%',
    height: '100%',
    border: 'none',
  }
};

export default VisorFacturaIframe;
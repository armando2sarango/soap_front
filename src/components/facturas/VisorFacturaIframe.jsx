import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getFacturaById } from '../../store/facturas/restCalls'; // ⬅️ Asegúrate de que esta ruta es correcta

const VisorFacturaIframe = () => {
  const [urlFactura, setUrlFactura] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchParams] = useSearchParams();
  // Aseguramos que el ID se lea como un número entero
  const idFactura = searchParams.get('id');

  useEffect(() => {
    if (!idFactura) {
      setError('No se proporcionó un ID de factura');
      setLoading(false);
      return;
    }

    cargarUrlFactura(idFactura);
  }, [idFactura]);

  const cargarUrlFactura = async (id) => {
    try {
      setLoading(true);
      
      // 1. Usar el cliente SOAP para obtener el DTO
      // getFacturaById ya maneja la conversión a SOAP y el POST.
      const facturaDto = await getFacturaById(parseInt(id, 10));

      if (!facturaDto) {
        throw new Error('Factura no encontrada o error de servicio (Respuesta vacía).');
      }

      // 2. Acceder a la URL de Supabase desde el DTO
      const urlSupabase = facturaDto.UriFactura; 

      if (!urlSupabase) {
        throw new Error('La factura no tiene un documento asociado.');
      }

      // Guardar la URL para el iframe
      setUrlFactura(urlSupabase);
      setLoading(false);

    } catch (err) {
      console.error('Error cargando factura:', err);
      // Capturamos el mensaje de error del servicio SOAP si existe.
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
      </div>
    );
  }

  return (
    <div style={styles.iframeContainer}>
      <iframe
        // La URL apunta directamente al HTML subido a Supabase
        src={urlFactura}
        style={styles.iframe}
        title="Factura"
        frameBorder="0"
        // Sandbox es una buena práctica para contenido de terceros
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
  // Animation spin CSS keyframes needed here for styles.spinner to work
  spinner: {
    border: '4px solid rgba(255,255,255,0.3)',
    borderTop: '4px solid white',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    animation: 'spin 1s linear infinite', // Requires @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } in global CSS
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
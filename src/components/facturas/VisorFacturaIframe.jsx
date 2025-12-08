import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getFacturaById } from '../../store/facturas/restCalls';

const VisorFacturaIframe = () => {
  const [urlFactura, setUrlFactura] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tipoDato, setTipoDato] = useState('html'); // 'html' o 'pdf'
  
  const [searchParams] = useSearchParams();
  const idFactura = searchParams.get('id');

  useEffect(() => {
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
    if (urlFactura && urlFactura.startsWith('blob:')) {
      URL.revokeObjectURL(urlFactura);
      setUrlFactura('');
    }

    try {
      setLoading(true);
      
      const facturaDto = await getFacturaById(parseInt(id, 10));

      if (!facturaDto || !facturaDto.UriFactura) {
        throw new Error('Factura no encontrada o URL no disponible.');
      }
      
      const urlSupabase = facturaDto.UriFactura;

      // Descargar el contenido
      const response = await fetch(urlSupabase);

      if (!response.ok) {
        throw new Error(`Error al descargar el documento (${response.status} ${response.statusText}).`);
      }
      
      // Detectar el tipo de contenido
      const contentType = response.headers.get('content-type') || '';
      
      // Si es PDF - REDIRIGIR DIRECTAMENTE
      if (contentType.includes('application/pdf') || urlSupabase.toLowerCase().endsWith('.pdf')) {
        // Redirigir directamente al PDF en lugar de usar iframe
        window.location.href = urlSupabase;
        return;
      }
      
      // Si es HTML (comportamiento original)
      const htmlText = await response.text();
      
      // Verificar si realmente es HTML
      if (htmlText.trim().startsWith('<!DOCTYPE') || htmlText.trim().startsWith('<html')) {
        const blob = new Blob([htmlText], { type: 'text/html' });
        const localUrl = URL.createObjectURL(blob);
        setTipoDato('html');
        setUrlFactura(localUrl);
      } else {
        // Si no es HTML ni PDF reconocible, intentar como HTML de todos modos
        const blob = new Blob([htmlText], { type: 'text/html' });
        const localUrl = URL.createObjectURL(blob);
        setTipoDato('html');
        setUrlFactura(localUrl);
      }
      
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
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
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
        src={urlFactura}
        style={styles.iframe}
        title="Factura"
        frameBorder="0"
        sandbox="allow-same-origin allow-scripts"
      />
      {tipoDato === 'pdf' && (
        <div style={styles.pdfHint}>
          📄 Visualizando PDF | Si no se muestra, <a href={urlFactura} target="_blank" rel="noopener noreferrer" style={styles.link}>descargar aquí</a>
        </div>
      )}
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
    position: 'relative',
  },
  iframe: {
    width: '100%',
    height: '100%',
    border: 'none',
  },
  pdfHint: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0,0,0,0.8)',
    color: 'white',
    padding: '10px 20px',
    borderRadius: '5px',
    fontSize: '14px',
    zIndex: 1000,
  },
  link: {
    color: '#4fc3f7',
    textDecoration: 'underline',
  }
};

export default VisorFacturaIframe;
import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { notification } from 'antd';
import LoginView from './LoginView';
import { loginThunk } from '../../store/usuarios/thunks';
import { setAuth } from '../../services/auth';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [api, contextHolder] = notification.useNotification();

  // Función helper para extraer mensajes de error
  const getErrorMessage = (error) => {
    let msg = 'Error al iniciar sesión.';
    if (typeof error === 'string') msg = error;
    else if (error?.message) msg = error.message;
    if (error?.data?.Message) msg = error.data.Message;
    if (error?.ExceptionMessage) msg = error.ExceptionMessage;
    return msg;
  };

  const handleLogin = async (email, password, rememberMe) => {
    setLoading(true);
    setError(null);
    
    try {
      // ✅ Solución Implementada: Eliminar espacios al inicio y final
      // Antes de enviar las credenciales a la API/Thunk.
      const credentials = {
        Email: email.trim(),
        Contrasena: password.trim()
      };
      
      const respuestaApi = await dispatch(loginThunk(credentials)).unwrap();

      if (!respuestaApi) {
        throw new Error('Credenciales incorrectas.');
      }
      
      const usuario = respuestaApi.data || respuestaApi;

      if (!usuario.IdUsuario && !usuario.idUsuario) {
        throw new Error('Error: La respuesta del servidor no contiene un ID de usuario válido.');
      }
      
      let carritoId = null;
      const links = respuestaApi.links || usuario.Links || [];
      
      if (Array.isArray(links)) {
        const linkCarrito = links.find(l => l.rel === 'carrito');
        if (linkCarrito) {
          carritoId = null; 
        }
      }
      
      setAuth({
        IdUsuario: usuario.IdUsuario || usuario.idUsuario,
        Email:     usuario.Email || usuario.email,
        Nombre:    usuario.Nombre || usuario.nombre,
        Apellido:  usuario.Apellido || usuario.apellido,
        Rol:       usuario.Rol || usuario.rol,
        carritoId: carritoId 
      });
      
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }
      
      api.success({
        message: 'Inicio de Sesión Exitoso',
        description: `¡Bienvenido ${usuario.Nombre || ''} ${usuario.Apellido || ''}!`,
        placement: 'topRight',
        duration: 3,
      });
      
      setTimeout(() => {
        navigate('/home');
      }, 500);

    } catch (error) {
      console.error('Error en login:', error);
      const errorMessage = getErrorMessage(error);
      setError(errorMessage);
      
      api.error({
        message: 'Error de Autenticación',
        description: errorMessage,
        placement: 'topRight',
        duration: 4,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateRegister = () => {
    navigate('/register');
  };

  return (
    <>
      {contextHolder} 
      <LoginView
        loading={loading}
        error={error}
        onLogin={handleLogin}
        onNavigateRegister={handleNavigateRegister}  
      />
    </>
  );
};

export default LoginPage;
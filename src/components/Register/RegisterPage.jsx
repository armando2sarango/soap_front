import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { notification } from 'antd';
import RegisterView from './RegisterView';
import { createUsuarioThunk } from '../../store/usuarios/thunks';

const RegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [api, contextHolder] = notification.useNotification();

  // ✅ Función helper para extraer mensajes de error
  const getErrorMessage = (error) => {
    let msg = 'No se pudo crear el usuario.';
    if (typeof error === 'string') msg = error;
    else if (error?.message) msg = error.message;
    if (error?.data?.Message) msg = error.data.Message;
    if (error?.ExceptionMessage) msg = error.ExceptionMessage;
    return msg;
  };

  const handleRegister = async (data) => {
    setLoading(true);
    
    try {
      const nuevoUsuario = {
        Nombre: data.nombre,
        Apellido: data.apellido,
        Email: data.email,
        Contrasena: data.password,
        Direccion: data.direccion,
        Pais: data.pais, 
        Edad: data.edad ? parseInt(data.edad) : 18,
        TipoIdentificacion: data.tipoIdentificacion || "Cédula",
        Identificacion: data.identificacion, 
        Rol: "Cliente", 
        UsuarioCorreo: data.email, 
        Links: [] 
      };
      
      await dispatch(createUsuarioThunk(nuevoUsuario)).unwrap();

      api.success({
        message: 'Registro Exitoso',
        description: '¡Tu cuenta ha sido creada! Redirigiendo al login...',
        placement: 'topRight',
        duration: 3,
      });
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error) {
      api.error({
        message: 'Error al Registrar Usuario',
        description: getErrorMessage(error),
        placement: 'topRight',
        duration: 4,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <RegisterView onRegister={handleRegister} loading={loading} /> 
    </>
  );
};

export default RegisterPage;
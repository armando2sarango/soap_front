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

    // ✅ FUNCIÓN DE LIMPIEZA DE ERRORES (Modificada para acortar y limpiar)
    const getErrorMessage = (error) => {
        let rawMsg = 'No se pudo crear el usuario.';
        
        // 1. Obtener el mensaje completo
        if (typeof error === 'string') rawMsg = error;
        else if (error?.message) rawMsg = error.message;
        else if (error?.data?.Message) rawMsg = error.data.Message;
        else if (error?.ExceptionMessage) rawMsg = error.ExceptionMessage;

        // 2. Limpiar la ruta del servidor (filtra cualquier texto después de 'en WS_Gestion_Servicios...' o 'en C:\')
        let cleanedMsg = rawMsg.split('en WS_Gestion_Servicios.')[0].trim();
        cleanedMsg = cleanedMsg.split('en C:\\')[0].trim();
        cleanedMsg = cleanedMsg.split('\n')[0].trim(); 
        
        // 3. Quitar el prefijo de error SOAP si aún existe
        if (cleanedMsg.includes('System.Web.Services.Protocols.SoapException:')) {
            // Dejar solo el texto después del prefijo SOAP (ej: "El correo electrónico es obligatorio.")
            cleanedMsg = cleanedMsg.replace('System.Web.Services.Protocols.SoapException:', '').trim();
        }
        
        return cleanedMsg || 'Ocurrió un error desconocido durante el registro.';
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
                // ✅ USAMOS getErrorMessage AQUÍ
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
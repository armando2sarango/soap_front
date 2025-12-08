// src/api/usuarios/restCalls.js
import { makeSoapRequest } from '../../services/soapClient';

const USERS_NAMESPACE = "http://rentaautos.com/"; // Sin barra al final
const USERS_SERVICE = process.env.REACT_APP_WS_USUARIOS; 

// ============================================================
// 🔑 LOGIN (WebMethod: Login)
// ============================================================
export async function login(credentials) {
    console.log('🔐 Credenciales recibidas:', credentials);
    
    const email = credentials.Email || credentials.email || '';
    const contrasena = credentials.Contrasena || credentials.contrasena || credentials.password || '';
    
    console.log('📧 Email a enviar:', email);
    console.log('🔒 Contraseña (longitud):', contrasena.length);
    
    if (!email || !contrasena) {
        throw new Error("Email y contraseña son obligatorios");
    }
    
    // 🎯 INTENTO 1: Parámetros simples en minúsculas
    console.log('🔄 Intento 1: minúsculas simples');
    let response = await makeSoapRequest(
        USERS_SERVICE,
        'Login',
        { 
            email: email,
            contrasena: contrasena
        },
        USERS_NAMESPACE
    );
    
    // 🎯 INTENTO 2: Si falla, probar con PascalCase
    if (!response.success && response.error.includes("obligatorios")) {
        console.log('🔄 Intento 2: PascalCase');
        response = await makeSoapRequest(
            USERS_SERVICE,
            'Login',
            { 
                Email: email,
                Contrasena: contrasena
            },
            USERS_NAMESPACE
        );
    }
    
    if (!response.success) {
        throw new Error(response.error || "Credenciales incorrectas.");
    }
    
    return response.data; 
}

// ============================================================
// 🔵 GET - Listar todos los usuarios
// ============================================================
export async function getUsuarios() {
    const response = await makeSoapRequest(
        USERS_SERVICE,
        'ListarUsuarios',
        {},
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        console.error(response.error);
        return [];
    }
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET - Obtener usuario por ID
// ============================================================
export async function getUsuarioById(id) {
    const response = await makeSoapRequest(
        USERS_SERVICE,
        'ObtenerUsuario',
        { id: id },
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        console.error(response.error);
        return null;
    }
    return response.data;
}

// ============================================================
// 🟢 POST - Crear Usuario
// ============================================================
// src/api/usuarios/restCalls.js

export async function createUsuario(userData) {
    // Mapear el objeto userData a parámetros planos
    const body = {
        nombre: userData.Nombre || userData.nombre || '',
        apellido: userData.Apellido || userData.apellido || '',
        email: userData.Email || userData.email || '',
        contrasena: userData.Contrasena || userData.contrasena || userData.password || '',
        direccion: userData.Direccion || userData.direccion || '',
        pais: userData.Pais || userData.pais || '',
        edad: userData.Edad || userData.edad || 0,
        tipoIdentificacion: userData.TipoIdentificacion || userData.tipoIdentificacion || '',
        identificacion: userData.Identificacion || userData.identificacion || '',
        rol: userData.Rol || userData.rol || 'Cliente'
    };

    console.log('📤 Body CrearUsuario:', body);

    const response = await makeSoapRequest(
        USERS_SERVICE,
        'CrearUsuario',
        body, // ✅ Enviar parámetros planos directamente
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error al crear el usuario.");
    }
    return response.data; 
}

// ============================================================
// 🟠 PUT - Actualizar Usuario
// ============================================================
// src/api/usuarios/restCalls.js
export async function updateUsuario(id, userData) {
    // Mapeamos el DTO del front a los parámetros planos del WebMethod
    const body = {
        idUsuario: id, // 👈 nombre EXACTO del parámetro del WebMethod

        nombre: userData.Nombre || userData.nombre || '',
        apellido: userData.Apellido || userData.apellido || '',
        email: userData.Email || userData.email || '',
        contrasena: userData.Contrasena || userData.contrasena || userData.password || '',
        direccion: userData.Direccion || userData.direccion || '',
        pais: userData.Pais || userData.pais || '',
        edad: userData.Edad || userData.edad || 0,
        tipoIdentificacion: userData.TipoIdentificacion || userData.tipoIdentificacion || '',
        identificacion: userData.Identificacion || userData.identificacion || '',
        rol: userData.Rol || userData.rol || 'Cliente'
    };

    console.log('📤 Body ActualizarUsuario:', body);

    const response = await makeSoapRequest(
        USERS_SERVICE,
        'ActualizarUsuario',
        body,
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error al actualizar el usuario.");
    }
    return response.data;
}

// ============================================================
// 🔴 DELETE - Eliminar Usuario
// ============================================================
export async function deleteUsuario(id) {
    const response = await makeSoapRequest(
        USERS_SERVICE,
        'EliminarUsuario',
        { idUsuario: id },
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error al eliminar el usuario.");
    }
    return true; 
}
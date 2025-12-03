// src/api/usuarios/restCalls.js
import { makeSoapRequest } from '../../services/soapClient';

const USERS_NAMESPACE = "http://tempuri.org"; // Sin barra al final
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
export async function createUsuario(userData) {
    const response = await makeSoapRequest(
        USERS_SERVICE,
        'CrearUsuario',
        { dto: userData },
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
export async function updateUsuario(id, userData) {
    const response = await makeSoapRequest(
        USERS_SERVICE,
        'ActualizarUsuario',
        { 
            id: id,
            dto: userData
        },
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
        { id: id },
        USERS_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error al eliminar el usuario.");
    }
    return true; 
}
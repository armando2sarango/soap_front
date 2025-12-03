// src/api/reservas/restCalls.js

import { makeSoapRequest } from '../../services/soapClient';

// ⚠️ CAMBIAR ESTO: Usar el namespace correcto del WebService
const RESERVA_NAMESPACE = "http://rentaautos.com/";
const RESERVA_SERVICE = process.env.REACT_APP_WS_RESERVA; 

// ============================================================
// 🔵 GET - Listar todas las reservas (Admin)
// ============================================================
export async function getReservas() {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'ObtenerReservas',
        {},
        RESERVA_NAMESPACE // Ahora será: http://rentaautos.com/ObtenerReservas
    );
    if (!response.success) throw new Error(response.error);
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🟣 GET - Listar por Usuario
// ============================================================
export async function getReservaByIdUsuario(idUsuario) {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'ObtenerReservasPorUsuario',
        { idUsuario: idUsuario },
        RESERVA_NAMESPACE
    );
    if (!response.success) {
        console.error(response.error);
        return [];
    }
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET - Obtener reserva por ID
// ============================================================
export async function getReservaById(id) {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'ObtenerReservaPorId',
        { idReserva: id },
        RESERVA_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    return response.data;
}

// ============================================================
// 🟢 POST - Crear nueva reserva
// ============================================================
export async function createReserva(reservaData) {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'CrearReserva', 
        { 
            reserva: reservaData 
        },
        RESERVA_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Fallo en la comunicación SOAP al crear reserva.");
    }
    return { idReserva: response.data }; 
}

// ============================================================
// 🔧 PATCH - Cambiar Estado
// ============================================================
export async function updateEstado(idReserva, nuevoEstado) {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'CambiarEstadoReserva',
        { 
            idReserva: idReserva,
            nuevoEstado: nuevoEstado
        },
        RESERVA_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    return true; 
}

// ============================================================
// 🔴 DELETE - Eliminar reserva
// ============================================================
export async function deleteReserva(id) {
    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'EliminarReserva',
        { idReserva: id },
        RESERVA_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    return true; 
}
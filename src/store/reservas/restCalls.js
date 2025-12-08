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
export async function updateReserva(idReserva, reservaData) {
    // Aseguramos que el ID de la reserva se pase en el DTO
    reservaData.IdReserva = idReserva; 

    const response = await makeSoapRequest(
        RESERVA_SERVICE,
        'ActualizarReserva', // Nombre del Web Method en C#
        { 
            // ⚠️ NOTA: El Web Method de C# recibe ReservaDto, no idReserva separado.
            // Ajustamos el payload para que coincida con el backend de C#
            reserva: reservaData 
        },
        RESERVA_NAMESPACE
    );
    
    // El Web Method retorna 'bool', pero el makeSoapRequest.data debería ser el objeto si la lógica lo devuelve.
    // Asumimos que si response.success es true, la actualización fue exitosa.
    if (!response.success) {
        throw new Error(response.error || "Fallo en la comunicación SOAP al actualizar reserva.");
    }
    
    // Dado que el backend retorna 'bool' (true/false) para ActualizarReserva, 
    // devolvemos la reservaData completa para que el slice la use.
    // Si el backend devolviera el objeto actualizado, usaríamos response.data.
    return reservaData; 
}
// src/api/pagos/restCalls.js
// Migración de REST a SOAP para Pagos

import { makeSoapRequest } from '../../services/soapClient'; // Tu cliente SOAP

// ⚠️ Namespace del WebService de Pagos. (Asumimos el que está en el .asmx.cs)
const PAGOS_NAMESPACE = "http://rentaautos.com.ec/ws/"; 
const PAGOS_SERVICE = process.env.REACT_APP_WS_PAGO; 

// ============================================================
// 🔵 GET: Listar todos los Pagos (Admin)
// WebMethod C#: ListarPagos
// ============================================================
export async function getPagos() {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'ListarPagos', // Nombre exacto del WebMethod
        {},
        PAGOS_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    // El WS devuelve un array plano de DTOs
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET: Obtener Pago por ID
// WebMethod C#: ObtenerPagoPorId
// ============================================================
export async function getPagoById(id) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'ObtenerPagoPorId',
        { idPago: id }, // Parámetro 'idPago' esperado
        PAGOS_NAMESPACE
    );
    // Si falla la lógica (ej: ID inválido), lanza error.
    if (!response.success) throw new Error(response.error);
    return response.data; 
}

// ============================================================
// 🟣 GET: Pagos por Reserva
// WebMethod C#: ListarPagosPorReserva
// ============================================================
export async function getPagosByReserva(idReserva) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'ListarPagosPorReserva',
        { idReserva: idReserva }, // Parámetro 'idReserva' esperado
        PAGOS_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 👤 GET: Pagos por Usuario
// WebMethod C#: ListarPagosPorUsuario
// ============================================================
export async function getPagosByUsuario(idUsuario) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'ListarPagosPorUsuario',
        { idUsuario: idUsuario }, // Parámetro 'idUsuario' esperado
        PAGOS_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🟢 POST: Crear Pago (Transacción y Facturación)
// WebMethod C#: PagarReserva
// ============================================================
export async function createPago(body) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'PagarReserva', 
        { req: body }, // El WebMethod C# espera un parámetro llamado 'req'
        PAGOS_NAMESPACE
    );
    
    if (!response.success) {
        // Lanzamos el mensaje exacto del backend (ej: "Sin fondos")
        throw new Error(response.error || "Error al procesar el pago");
    }
    // El WS devuelve un objeto de respuesta (PagoRespuestaSoapDto)
    return response.data; 
}

// ============================================================
// 🟠 PUT: Actualizar Pago
// WebMethod C#: ActualizarPago
// ============================================================
export async function updatePago(id, body) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'ActualizarPago',
        { 
            idPago: id, 
            pago: body 
        },
        PAGOS_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    // El WS devuelve un string de éxito
    return response.data.toLowerCase().includes('actualizado'); 
}

// ============================================================
// 🔴 DELETE: Eliminar Pago
// WebMethod C#: EliminarPago
// ============================================================
export async function deletePago(id) {
    const response = await makeSoapRequest(
        PAGOS_SERVICE,
        'EliminarPago',
        { idPago: id },
        PAGOS_NAMESPACE
    );
    if (!response.success) throw new Error(response.error);
    // El WS devuelve un string de éxito
    return response.data.toLowerCase().includes('eliminado');
}
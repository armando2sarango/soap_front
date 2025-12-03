// src/api/facturas/restCalls.js (VERSIÓN SOAP)

import { makeSoapRequest } from '../../services/soapClient';

const FACTURA_NAMESPACE = "http://rentaautos.com.ec/"; // ⚠️ Verifica si es este namespace
const FACTURA_SERVICE = process.env.REACT_APP_WS_FACTURA; 

// ============================================================
// 🔵 GET - Listar todas las facturas (Admin)
// WebMethod: ListarTodasLasFacturas
// ============================================================
export async function getfacturas() {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'ListarTodasLasFacturas',
        {},
        FACTURA_NAMESPACE
    );
    
    if (!response.success) return [];
    
    // El WS devuelve un array plano de DTOs
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🟣 GET - Listar facturas por usuario
// WebMethod: ListarFacturasPorUsuario
// ============================================================
export async function getFacturasByUsuario(idUsuario) {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'ListarFacturasPorUsuario',
        { idUsuario: idUsuario },
        FACTURA_NAMESPACE
    );
    
    if (!response.success) return [];
    
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET - Obtener factura por ID
// WebMethod: ObtenerFacturaPorId
// ============================================================
export async function getFacturaById(id) {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'ObtenerFacturaPorId',
        { idFactura: id }, // ⚠️ El WebMethod podría esperar 'id' o 'idFactura'
        FACTURA_NAMESPACE
    );
    
    if (!response.success) return null;
    
    return response.data;
}

// ============================================================
// 🟢 POST - Crear nueva factura
// WebMethod: CrearFactura
// ============================================================
export async function createFactura(body) {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'CrearFactura',
        { 
            facturaDto: body // ⚠️ Verificar si espera 'facturaDto' u otro nombre
        },
        FACTURA_NAMESPACE
    );
    
    if (!response.success) return null;
    
    return response.data;
}

// ============================================================
// 🔧 PUT - Actualizar factura
// WebMethod: ActualizarFactura
// ============================================================
export async function updateFactura(id, body) {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'ActualizarFactura',
        { 
            idFactura: id, // ⚠️ Podría requerir el ID como parámetro separado
            facturaDto: body
        },
        FACTURA_NAMESPACE
    );
    
    if (!response.success) return null;
    
    return response.data;
}

// ============================================================
// 🔴 DELETE - Eliminar factura
// WebMethod: EliminarFactura
// ============================================================
export async function deleteFactura(id) {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'EliminarFactura',
        { idFactura: id }, // ⚠️ Verificar nombre del parámetro
        FACTURA_NAMESPACE
    );
    
    return response.success;
}
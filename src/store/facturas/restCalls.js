// src/api/facturas/restCalls.js (VERSIÓN SOAP)

import { makeSoapRequest } from '../../services/soapClient';

const FACTURA_NAMESPACE = 'http://rentaautos.com/'; // ⚠ Verifica si es este namespace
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
    'GetFacturasPorUsuario', // ⚠ Asegúrate que este sea el nombre correcto del método
    {
      // ⚠ usar base 10
      idUsuario: parseInt(idUsuario, 10),
    },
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
    { idFactura: id }, // ⚠ El WebMethod podría esperar 'id' o 'idFactura'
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
  // Opcional: asegurar que solo mandas lo necesario
  const facturaPayload = {
    IdReserva: body.IdReserva,
    ValorTotal: body.ValorTotal,
    // agrega otros campos si tu FacturaDto los necesita
  };

  const response = await makeSoapRequest(
    FACTURA_SERVICE,
    'CrearFactura',
    {
      factura: facturaPayload,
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
// src/api/facturas/restCalls.js
export async function updateFactura(idFactura, factura) {
  const response = await makeSoapRequest(
    FACTURA_SERVICE,
    'ActualizarFactura',
    {
      idFactura: parseInt(idFactura, 10), // me aseguro que vaya como número
      factura: {
        IdFactura: parseInt(idFactura, 10),
        IdReserva: factura.IdReserva,
        ValorTotal: factura.ValorTotal,
        // agrega otros campos del DTO si los tienes (UriFactura, etc.)
      },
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
    { idFactura: id },
    FACTURA_NAMESPACE
  );

  // Si makeSoapRequest no lanzó un error (SoapFault),
  // verificamos que el Web Method haya retornado 'true'.
  if (response.success && response.data === true) {
    return true;
  }
  
  // Si la llamada fue OK (success: true) pero data es false, o cualquier otro caso,
  // lanzamos un error que el thunk atrapará como 'rejected'.
  throw new Error("La eliminación no fue exitosa o la factura no fue encontrada.");
}
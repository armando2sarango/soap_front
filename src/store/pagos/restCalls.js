// src/api/pagos/restCalls.js
// Migración de REST a SOAP para Pagos

import { makeSoapRequest } from '../../services/soapClient';

const PAGOS_NAMESPACE = "http://rentaautos.com/";
const PAGOS_SERVICE = process.env.REACT_APP_WS_PAGO;

// ============================================================
// 🔵 GET: Listar todos los Pagos (Admin)
// ============================================================
export async function getPagos() {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'ListarPagos',
    {},
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al listar pagos");
  }

  return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET: Obtener Pago por ID
// ============================================================
export async function getPagoById(id) {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'ObtenerPagoPorId',
    { idPago: id },
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al obtener pago");
  }

  return response.data;
}

// ============================================================
// 🟣 GET: Pagos por Reserva
// ============================================================
export async function getPagosByReserva(idReserva) {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'ListarPagosPorReserva',
    { idReserva: idReserva },
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al obtener pagos por reserva");
  }

  return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 👤 GET: Pagos por Usuario
// ============================================================
export async function getPagosByUsuario(idUsuario) {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'ListarPagosPorUsuario',
    { idUsuario: idUsuario },
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al obtener pagos por usuario");
  }

  return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🟢 POST: Crear Pago (Transacción y Facturación)
// ============================================================
export async function createPago(body) {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'PagarReserva',
    { req: body }, // PagarReserva(PagoRequestDto req)
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al procesar el pago");
  }

  // Validamos la estructura de la respuesta
  const data = response.data || {};
  if (data.Aprobado !== true) {
    const msg = data.Mensaje || "Pago no aprobado por el banco";
    throw new Error(msg);
  }

  return data;
}

// ============================================================
// 🟠 PUT: Actualizar Pago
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

  if (!response.success) {
    throw new Error(response.error || "Error al actualizar pago");
  }

  const msg = (response.data || "").toString().toLowerCase();
  return msg.includes('actualizado');
}

// ============================================================
// 🔴 DELETE: Eliminar Pago
// ============================================================
export async function deletePago(id) {
  const response = await makeSoapRequest(
    PAGOS_SERVICE,
    'EliminarPago',
    { idPago: id },
    PAGOS_NAMESPACE
  );

  if (!response.success) {
    throw new Error(response.error || "Error al eliminar pago");
  }

  const msg = (response.data || "").toString().toLowerCase();
  return msg.includes('eliminado');
}
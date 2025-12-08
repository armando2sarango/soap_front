// src/api/carrito/restCalls.js

import { makeSoapRequest } from '../../services/soapClient'; 

const CARRITO_NAMESPACE = "http://rentaautos.com/"; 
// Igual que Facturas: el host está en REACT_APP_SOAP_BASE_URL
const CARRITO_SERVICE = '/WS_CarritoDetalle.asmx'; 

// ============================================================
// 🔵 GET - Obtener Detalle del Carrito (por IdCarrito)
// ============================================================
export async function getCarritos(idCarrito) {
  const id = Number(idCarrito);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('ID de carrito inválido.');
  }

  const response = await makeSoapRequest(
    CARRITO_SERVICE,
    'ObtenerCarrito', 
    { idCarrito: id },
    CARRITO_NAMESPACE
  );
  
  if (!response.success) {
    throw new Error(response.error || "Fallo en la comunicación SOAP al obtener carrito.");
  }
  
  const resultado = response.data;
  
  // Carrito no encontrado
  if (resultado?.exito === false) {
    return { 
      IdCarrito: null,
      IdUsuario: null,
      FechaCreacion: null,
      Items: [],
      mensaje: resultado.mensaje || "Carrito no encontrado",
      exito: false
    };
  }
  
  const carrito = resultado?.carrito;
  
  if (!carrito) {
    return { 
      IdCarrito: null,
      IdUsuario: null,
      FechaCreacion: null,
      Items: [],
      mensaje: "Respuesta inválida del servicio.",
      exito: false
    };
  }
  
  let items = [];
  
  if (carrito.Items) {
    const itemsData = carrito.Items.CarritoItemDto;
    
    if (Array.isArray(itemsData)) {
      items = itemsData;
    } else if (itemsData) {
      items = [itemsData];
    }
  }
  
  return {
    IdCarrito: carrito.IdCarrito,
    IdUsuario: carrito.IdUsuario,
    FechaCreacion: carrito.FechaCreacion,
    Items: items,
    mensaje: resultado.mensaje,
    exito: resultado.exito
  };
}

// ============================================================
// 🟢 POST - Agregar Vehículo al Carrito
// ============================================================
export async function createCarrito(carritoData) {
  const idUsuario = Number(carritoData.IdUsuario);
  const idVehiculo = Number(carritoData.IdVehiculo);

  if (!Number.isInteger(idUsuario) || idUsuario <= 0 ||
      !Number.isInteger(idVehiculo) || idVehiculo <= 0) {
    throw new Error('Datos inválidos para crear carrito.');
  }

  const response = await makeSoapRequest(
    CARRITO_SERVICE,
    'AgregarVehiculo',
    { 
      idUsuario, 
      idVehiculo
    },
    CARRITO_NAMESPACE
  );
  
  if (!response.success) {
    throw new Error(response.error || "Fallo en la comunicación SOAP al agregar item.");
  }
  
  const resultado = response.data;
  
  if (resultado?.exito === false) {
    throw new Error(resultado.mensaje || "Error al agregar vehículo al carrito.");
  }
  
  return { 
    mensaje: resultado.mensaje,
    idCarrito: resultado.idCarrito
  }; 
}

// ============================================================
// 🔴 DELETE - Eliminar Item del Carrito
// ============================================================
export async function deleteCarrito(idItem) {
  const id = Number(idItem);
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('ID de item inválido.');
  }

  const response = await makeSoapRequest(
    CARRITO_SERVICE,
    'DeleteItem',
    { idItem: id },
    CARRITO_NAMESPACE
  );
  
  if (!response.success) {
    throw new Error(response.error || "Fallo en la comunicación SOAP al eliminar item.");
  }
  
  const r = response.data;

  // Caso respuesta: { exito, mensaje }
  if (r && typeof r === 'object') {
    return !!r.exito;
  }

  // Caso respuesta texto plano
  if (typeof r === 'string') {
    return r.toLowerCase().includes('eliminado');
  }

  return false;
}
// src/api/carrito/restCalls.js

import { makeSoapRequest } from '../../services/soapClient'; 

const CARRITO_NAMESPACE = "http://tempuri.org/"; 
const CARRITO_SERVICE = process.env.REACT_APP_WS_CARRITO; 

// ============================================================
// 🔵 GET - Obtener Detalle del Carrito (CORREGIDO)
// ============================================================
export async function getCarritos(idCarrito) {
    const response = await makeSoapRequest(
        CARRITO_SERVICE,
        'ObtenerCarrito', 
        { idCarrito: idCarrito },
        CARRITO_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Fallo en la comunicación SOAP al obtener carrito.");
    }
    
    const resultado = response.data;
    
    // ✅ CASO 1: Carrito no existe (exito: false)
    if (resultado?.exito === false) {
        return { 
            Items: [],
            mensaje: resultado.mensaje || "Carrito no encontrado",
            exito: false
        };
    }
    
    // ✅ CASO 2: Carrito existe (tiene propiedad "carrito")
    const carrito = resultado?.carrito;
    
    if (!carrito) {
        // Si no hay ni "exito" ni "carrito", algo salió mal
        return { Items: [] };
    }
    
    // Normalizar Items: puede venir como array o como objeto único
    let items = [];
    
    if (carrito.Items) {
        const itemsData = carrito.Items.CarritoItemDto;
        
        if (Array.isArray(itemsData)) {
            items = itemsData;
        } else if (itemsData) {
            items = [itemsData]; // Si es un solo objeto, lo convertimos a array
        }
    }
    
    return {
        IdCarrito: carrito.IdCarrito,
        IdUsuario: carrito.IdUsuario,
        FechaCreacion: carrito.FechaCreacion,
        Items: items
    };
}

// ============================================================
// 🟢 POST - Agregar Vehículo al Carrito
// ============================================================
export async function createCarrito(carritoData) {
    const response = await makeSoapRequest(
        CARRITO_SERVICE,
        'AgregarVehiculo',
        { 
            idUsuario: carritoData.IdUsuario, 
            idVehiculo: carritoData.IdVehiculo 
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
    const response = await makeSoapRequest(
        CARRITO_SERVICE,
        'DeleteItem',
        { idItem: idItem },
        CARRITO_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Fallo en la comunicación SOAP al eliminar item.");
    }
    
    return response.data.toLowerCase().includes('eliminado');
}
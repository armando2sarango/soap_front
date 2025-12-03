// src/api/autos/restCalls.js

import { makeSoapRequest } from '../../services/soapClient';

const VEHICULO_NAMESPACE = "http://rentaautos.ec/gestion"; 
const VEHICULO_SERVICE = process.env.REACT_APP_WS_VEHICULO;

// ============================================================
// 🔧 UTILIDAD: Convertir objeto camelCase a PascalCase
// ============================================================
function toPascalCase(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    
    const result = {};
    
    for (const [key, value] of Object.entries(obj)) {
        // Convertir la primera letra a mayúscula
        const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
        
        // Si el valor es null/undefined, mantenerlo
        if (value === null || value === undefined) {
            result[pascalKey] = value;
        }
        // Si es un objeto anidado, convertirlo recursivamente
        else if (typeof value === 'object' && !Array.isArray(value)) {
            result[pascalKey] = toPascalCase(value);
        }
        // Si es array de objetos, convertir cada elemento
        else if (Array.isArray(value)) {
            result[pascalKey] = value.map(item => 
                typeof item === 'object' ? toPascalCase(item) : item
            );
        }
        // Valores primitivos
        else {
            result[pascalKey] = value;
        }
    }
    
    return result;
}

// ============================================================
// 🔵 GET - Listar todos los vehículos
// ============================================================
export async function getVehiculos() {
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'obtenerVehiculos',
        {},
        VEHICULO_NAMESPACE
    );
    if (!response.success) { 
        console.error(response.error); 
        return []; 
    }
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔍 GET - Obtener vehículo por ID
// ============================================================
export async function getVehiculoById(id) {
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'obtenerVehiculoPorId',
        { id: id },
        VEHICULO_NAMESPACE
    );
    
    if (!response.success) {
        console.error("Error SOAP al obtener vehículo:", response.error);
        return null;
    }
    return response.data;
}

// ============================================================
// 🟢 POST - Crear nuevo vehículo
// ============================================================
export async function createVehiculo(vehiculoData) {
    // 🔧 Convertir a PascalCase antes de enviar
    const vehiculoPascal = toPascalCase(vehiculoData);
    
    console.log('📤 Datos a crear (PascalCase):', vehiculoPascal);
    
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'crearVehiculo',
        { vehiculo: vehiculoPascal },
        VEHICULO_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error SOAP al crear vehículo.");
    }
    return response.data;
}

// ============================================================
// 🟠 PUT - Actualizar vehículo
// ============================================================
export async function updateVehiculo(id, vehiculoData) {
    // 🔧 Convertir a PascalCase antes de enviar
    const vehiculoPascal = toPascalCase(vehiculoData);
    
    console.log('📤 Datos a actualizar (PascalCase):', vehiculoPascal);
    
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'actualizarVehiculo',
        { 
            idVehiculo: id,
            vehiculo: vehiculoPascal 
        },
        VEHICULO_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error SOAP al actualizar vehículo.");
    }
    return response.data;
}

// ============================================================
// 🔴 DELETE - Eliminar vehículo
// ============================================================
export async function deleteVehiculo(id) {
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'eliminarVehiculo',
        { idVehiculo: id },
        VEHICULO_NAMESPACE
    );
    
    if (!response.success) {
        throw new Error(response.error || "Error SOAP al eliminar vehículo.");
    }
    return true;
}

// ============================================================
// 🔍 BUSCAR - Buscar vehículos por filtros
// ============================================================
export async function buscarVehiculos(filtros) {
    const response = await makeSoapRequest(
        VEHICULO_SERVICE,
        'buscarVehiculos',
        {
            categoria: filtros.categoria || null,
            transmision: filtros.transmision || null,
            estado: filtros.estado || null
        },
        VEHICULO_NAMESPACE
    );
    
    if (!response.success) {
        console.error("Error SOAP al buscar:", response.error);
        throw new Error(response.error || "Fallo en la comunicación SOAP al buscar.");
    }
    return Array.isArray(response.data) ? response.data : [];
}
import { makeSoapRequest } from '../../services/soapClient';

const VEHICULO_NAMESPACE = "http://rentaautos.com/"; 
const VEHICULO_SERVICE = process.env.REACT_APP_WS_VEHICULO;

// ============================================================
// 🔧 UTILIDAD: Convertir objeto camelCase a PascalCase
// ============================================================
function toPascalCase(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  
  const result = {};
  
  for (const [key, value] of Object.entries(obj)) {
    const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);

    if (value === null || value === undefined) {
      result[pascalKey] = value;
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      result[pascalKey] = toPascalCase(value);
    } else if (Array.isArray(value)) {
      result[pascalKey] = value.map(item =>
        typeof item === 'object' ? toPascalCase(item) : item
      );
    } else {
      result[pascalKey] = value;
    }
  }
  
  return result;
}

// ============================================================
// 🔵 GET - Listar todos los vehículos
// WebMethod: obtenerVehiculos()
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
// WebMethod: obtenerVehiculoPorId(int idVehiculo)
// ============================================================
// ============================================================
// 🔍 GET - Obtener vehículo por ID
// WebMethod: obtenerVehiculoPorId(int idVehiculo)
// ============================================================
export async function getVehiculoById(id) {
  
  // 💡 Recomendación: Validar si el ID es nulo antes de la llamada SOAP
  if (id === null || id === undefined) {
    throw new Error("El ID del vehículo no puede ser nulo.");
  }

  // 💡 Recomendación: Validar que el namespace esté cargado
  if (!VEHICULO_NAMESPACE || typeof VEHICULO_NAMESPACE !== 'string') {
    console.error("VEHICULO_NAMESPACE es inválido:", VEHICULO_NAMESPACE);
    // Podrías devolver un error aquí si es crítico
  }
  
  const response = await makeSoapRequest(
    VEHICULO_SERVICE,
    'obtenerVehiculoPorId',
    { idVehiculo: id },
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
// WebMethod: crearVehiculo(VehiculoDto vehiculo)
// ============================================================
export async function createVehiculo(vehiculoData) {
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
// WebMethod: actualizarVehiculo(int idVehiculo, VehiculoDto vehiculo)
// ============================================================
export async function updateVehiculo(id, vehiculoData) {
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
// WebMethod: eliminarVehiculo(int idVehiculo)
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
// WebMethod: buscarVehiculos(string categoria, string transmision, string estado)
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
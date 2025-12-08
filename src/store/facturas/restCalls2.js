import { makeSoapRequest } from '../../services/soapClient'; // Asume que esta función existe

const FACTURA_SERVICE = '/WS_Factura.asmx'; 
const FACTURA_NAMESPACE = "http://rentaautos.com/"; 

// ============================================================
// 🟣 GET: Obtener facturas por Usuario (WebMethod: GetFacturasPorUsuario)
// ⚠️ Nota: Usamos 'idUsuario' en minúscula para el backend.
// ============================================================
export async function getFacturasByUsuario(idUsuario) {
    // 🚨 Este log nos ayuda a ver QUÉ valor sale del frontend.
    console.log(`[FRONT] Enviando a GetFacturasPorUsuario: ID ${idUsuario}`); 
    
const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'GetFacturasPorUsuario',
        // 🚨 ASEGÚRATE DE QUE LA CLAVE ES 'idUsuario' y que NO HAY ANIDACIÓN EXTRA AQUÍ.
        { idUsuario: parseInt(idUsuario, 10) }, // ✅ ESTO ES CORRECTO
        // 🛑 EVITA ESTO: { params: { idUsuario: parseInt(idUsuario, 10) } }
        // 🛑 O ESTO: { idUsuario: { value: parseInt(idUsuario, 10) } }
        FACTURA_NAMESPACE
    );
    
    if (!response.success) {
        // Lanza un error para ser capturado en el componente
        throw new Error(response.error || "Error SOAP al obtener facturas.");
    }
    
    // Si la llamada fue exitosa, devuelve el array de FacturaDto
    return Array.isArray(response.data) ? response.data : [];
}

// ============================================================
// 🔵 GET: Obtener todas las facturas (WebMethod: ListarTodasLasFacturas)
// ============================================================
export async function getTodasFacturas() {
    const response = await makeSoapRequest(
        FACTURA_SERVICE,
        'ListarTodasLasFacturas',
        {},
        FACTURA_NAMESPACE
    );
    
    if (!response.success) throw new Error(response.error || "Error SOAP al obtener todas las facturas.");
    return Array.isArray(response.data) ? response.data : [];
}
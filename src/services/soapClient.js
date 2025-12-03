// src/services/soapClient.js (VERSIÓN FINAL COMPLETA)

/**
 * Cliente genérico para construir y enviar peticiones SOAP/XML a servicios ASMX.
 * @param {string} servicePath - Ruta del archivo ASMX (ej: /WS_Vehiculos.asmx)
 * @param {string} methodName - Nombre del método SOAP a llamar (ej: 'obtenerVehiculos')
 * @param {object} params - Objeto con los parámetros del método
 * @param {string} namespaceUri - Namespace del servicio
 */
export async function makeSoapRequest(servicePath, methodName, params = {}, namespaceUri) {
    // Normalizar el namespace: eliminar barra final si existe
    let NAMESPACE = namespaceUri || "http://tempuri.org/";
    if (NAMESPACE.endsWith('/')) {
        NAMESPACE = NAMESPACE.slice(0, -1); // Quitar la última barra
    }
    
    const fullUrl = `${process.env.REACT_APP_SOAP_BASE_URL}${servicePath}`;
    
    // ============================================================
    // FUNCIÓN AUXILIAR: Escapar caracteres especiales XML
    // ============================================================
    const escapeXml = (str) => {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    };

    // ============================================================
    // FUNCIÓN AUXILIAR: Construir XML de parámetros
    // ============================================================
    const buildParamsXml = (obj) => {
        if (!obj || typeof obj !== 'object') return '';
        
        let xml = '';
        
        for (const [key, value] of Object.entries(obj)) {
            // 🚨 VALIDACIÓN: Ignorar claves vacías o inválidas
            if (!key || key.trim() === '' || typeof key !== 'string') {
                console.warn(`⚠️ Clave inválida ignorada:`, key);
                continue;
            }
            
            // Sanitizar el nombre de la clave
            const sanitizedKey = key.trim().replace(/[^a-zA-Z0-9_]/g, '_');
            
            // 🚨 Manejar valores null/undefined como xsi:nil
            if (value === null || value === undefined) {
                xml += `<${sanitizedKey} xsi:nil="true" />`;
                continue;
            }
            
            // 🚨 Manejar strings vacíos como xsi:nil
            if (value === '') {
                xml += `<${sanitizedKey} xsi:nil="true" />`;
                continue;
            }
            
            // Manejar arrays
            if (Array.isArray(value)) {
                value.forEach(item => {
                    if (typeof item === 'object' && item !== null) {
                        xml += `<${sanitizedKey}>${buildParamsXml(item)}</${sanitizedKey}>`;
                    } else {
                        xml += `<${sanitizedKey}>${escapeXml(item)}</${sanitizedKey}>`;
                    }
                });
                continue;
            }
            
            // Manejar objetos anidados
            if (typeof value === 'object') {
                xml += `<${sanitizedKey}>${buildParamsXml(value)}</${sanitizedKey}>`;
                continue;
            }
            
            // Valores primitivos (string, number, boolean)
            xml += `<${sanitizedKey}>${escapeXml(value)}</${sanitizedKey}>`;
        }
        
        return xml;
    };

    // 🔍 DEBUG: Inspeccionar parámetros antes de construir XML
    console.log('📤 SOAP Request:', {
        method: methodName,
        params: JSON.stringify(params, null, 2)
    });
    
    // 🚨 VALIDACIÓN EXTRA: Detectar claves vacías recursivamente
    const findEmptyKeys = (obj, path = '') => {
        const issues = [];
        if (obj && typeof obj === 'object') {
            for (const [key, value] of Object.entries(obj)) {
                const currentPath = path ? `${path}.${key}` : key;
                
                if (!key || key.trim() === '') {
                    issues.push(`❌ CLAVE VACÍA en: ${path || 'raíz'}`);
                }
                
                if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                    issues.push(...findEmptyKeys(value, currentPath));
                }
            }
        }
        return issues;
    };
    
    const emptyKeyIssues = findEmptyKeys(params);
    if (emptyKeyIssues.length > 0) {
        console.error('🚨 CLAVES VACÍAS DETECTADAS:', emptyKeyIssues);
        console.error('🔍 Objeto completo:', params);
    }

    // ============================================================
    // 1. CONSTRUIR EL ENVELOPE SOAP COMPLETO
    // ============================================================
    const soapEnvelope = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
               xmlns:xsd="http://www.w3.org/2001/XMLSchema" 
               xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
    <soap:Body>
        <${methodName} xmlns="${NAMESPACE}">
            ${buildParamsXml(params)}
        </${methodName}>
    </soap:Body>
</soap:Envelope>`;

    // 🔍 DEBUG: Ver el XML generado
    console.log('📄 SOAP Envelope:', soapEnvelope);
    console.log('🔑 SOAPAction:', `${NAMESPACE}/${methodName}`);

    // ============================================================
    // 2. ENVIAR LA PETICIÓN SOAP
    // ============================================================
    try {
        const response = await fetch(fullUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/xml; charset=utf-8',
                'SOAPAction': `${NAMESPACE}/${methodName}` // ✅ Formato: namespace/metodo
            },
            body: soapEnvelope,
        });

        const textResponse = await response.text();
        console.log('📥 SOAP Response:', textResponse);
        
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(textResponse, "text/xml");
        
        // ============================================================
        // 3. MANEJO DE ERRORES SOAP (Fault)
        // ============================================================
        const fault = xmlDoc.getElementsByTagName("soap:Fault")[0];
        if (fault) {
            const faultString = xmlDoc.getElementsByTagName("faultstring")[0];
            const errorMessage = faultString ? faultString.textContent : "Error desconocido en el servidor SOAP";
            console.error('❌ SOAP Fault:', errorMessage);
            return { success: false, error: errorMessage };
        }

        // ============================================================
        // 4. EXTRACCIÓN Y APLANAMIENTO DEL RESULTADO
        // ============================================================
        const resultTag = xmlDoc.getElementsByTagName(`${methodName}Result`)[0];
        
        if (resultTag) {
            const parsedObject = parseXmlToObject(resultTag);
            
            // Si el resultado es un objeto con un solo array, aplanarlo
            if (typeof parsedObject === 'object' && parsedObject !== null) {
                const resultKeys = Object.keys(parsedObject);
                if (resultKeys.length === 1 && Array.isArray(parsedObject[resultKeys[0]])) {
                    return { success: true, data: parsedObject[resultKeys[0]] };
                }
            }
            
            return { success: true, data: parsedObject };
        }
        
        return { success: true, data: 'Operación completada' };

    } catch (error) {
        console.error('❌ SOAP Error:', error);
        return { success: false, error: error.message || "Error de conexión o red." };
    }
}

// ============================================================
// FUNCIÓN: Parsear un nodo XML a un objeto JavaScript
// ============================================================
function parseXmlToObject(node) {
    if (!node) return null;

    const children = Array.from(node.children);

    // Si no tiene hijos, extraer el valor del texto
    if (children.length === 0) {
        const text = node.textContent.trim();
        
        // Convertir booleanos
        if (text === 'true') return true;
        if (text === 'false') return false;
        
        // Convertir números
        if (!isNaN(text) && text !== '') return Number(text);
        
        return text;
    }

    const obj = {};
    
    // Procesar cada hijo
    for (const child of children) {
        if (child.nodeType !== 1) continue; 
        
        const key = child.nodeName;
        const value = parseXmlToObject(child);
        
        // Si la clave ya existe, convertirla en array
        if (obj[key]) {
            if (!Array.isArray(obj[key])) {
                obj[key] = [obj[key]];
            }
            obj[key].push(value);
        } else {
            obj[key] = value;
        }
    }

    return obj;
}

import { loaderOn, loaderOff } from '../utils/loaderManager';


export async function makeSoapRequest(servicePath, methodName, params = {}, namespaceUri) {

  const DEFAULT_NAMESPACE = "http://rentaautos.com/";
  const NAMESPACE = namespaceUri || DEFAULT_NAMESPACE;

  const baseUrl = process.env.REACT_APP_SOAP_BASE_URL || "";
  const fullUrl = `${baseUrl}${servicePath}`;
  const escapeXml = (str) => {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  };

  const buildParamsXml = (obj) => {
    if (!obj || typeof obj !== "object") return "";

    let xml = "";

    for (const [key, value] of Object.entries(obj)) {
      if (!key || typeof key !== "string" || key.trim() === "") {
        console.warn("⚠ Clave inválida ignorada:", key);
        continue;
      }

      
      const sanitizedKey = key.trim().replace(/[^a-zA-Z0-9_]/g, "_");

      // null o vacío → xsi:nil
      if (value === null || value === undefined || value === "") {
        xml += `<${sanitizedKey} xsi:nil="true" />`;
        continue;
      }

      // Arrays → etiqueta repetida
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (typeof item === "object" && item !== null) {
            xml += `<${sanitizedKey}>${buildParamsXml(item)}</${sanitizedKey}>`;
          } else {
            xml += `<${sanitizedKey}>${escapeXml(item)}</${sanitizedKey}>`;
          }
        });
        continue;
      }

      // Objetos anidados → XML anidado
      if (typeof value === "object") {
        xml += `<${sanitizedKey}>${buildParamsXml(value)}</${sanitizedKey}>`;
        continue;
      }

      // Primitivos (string, number, bool)
      xml += `<${sanitizedKey}>${escapeXml(value)}</${sanitizedKey}>`;
    }

    return xml;
  };

  console.log("📤 SOAP Request JS:", {
    url: fullUrl,
    method: methodName,
    params: JSON.stringify(params, null, 2),
    namespace: NAMESPACE,
  });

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

  const soapAction = NAMESPACE.endsWith("/")
    ? `${NAMESPACE}${methodName}`
    : `${NAMESPACE}/${methodName}`;

  console.log("📄 SOAP Envelope XML:", soapEnvelope);
  console.log("🔑 SOAPAction:", soapAction);

  // ✅ MOSTRAR LOADER ANTES DE LA PETICIÓN
  loaderOn();

  try {
    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        SOAPAction: soapAction,
      },
      body: soapEnvelope,
    });

    const textResponse = await response.text();
    console.log("📥 SOAP Raw Response:", textResponse);

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(textResponse, "text/xml");

    // ==============================
    // ⚠ Manejo de Fault SOAP
    // ==============================
    const fault =
      xmlDoc.getElementsByTagName("soap:Fault")[0] ||
      xmlDoc.getElementsByTagName("Fault")[0];

    if (fault) {
      const faultString = fault.getElementsByTagName("faultstring")[0];
      const errorMessage = faultString
        ? faultString.textContent
        : "Error desconocido en el servidor SOAP";

      console.error("❌ SOAP Fault:", errorMessage);

      // ✅ OCULTAR LOADER EN CASO DE ERROR
      loaderOff();

      return {
        success: false,
        error: errorMessage,
      };
    }

    // ==============================
    // ✅ Extraer <MethodNameResult>
    // ==============================
    const resultTagName = `${methodName}Result`;
    const resultTag = xmlDoc.getElementsByTagName(resultTagName)[0];

    if (resultTag) {
      const parsedObject = parseXmlToObject(resultTag);

      // Si el resultado es un objeto con una sola propiedad que es un array, la aplanamos
      if (typeof parsedObject === "object" && parsedObject !== null) {
        const keys = Object.keys(parsedObject);
        if (keys.length === 1 && Array.isArray(parsedObject[keys[0]])) {
          // ✅ OCULTAR LOADER AL FINALIZAR
          loaderOff();
          return { success: true, data: parsedObject[keys[0]] };
        }
      }

      // ✅ OCULTAR LOADER AL FINALIZAR
      loaderOff();
      return { success: true, data: parsedObject };
    }

    // Si no hay resultTag, lo consideramos error
    if (!response.ok) {
      // ✅ OCULTAR LOADER EN CASO DE ERROR
      loaderOff();
      return {
        success: false,
        error: `HTTP ${response.status} - ${response.statusText}`,
      };
    }

    // ✅ OCULTAR LOADER EN CASO DE ERROR
    loaderOff();
    return {
      success: false,
      error: "No se encontró tag de resultado en la respuesta SOAP.",
    };
  } catch (error) {
    console.error("❌ SOAP Error (fetch):", error);
    
    // ✅ OCULTAR LOADER EN CASO DE ERROR
    loaderOff();
    
    return { 
      success: false, 
      error: error.message || "Error de conexión o red." 
    };
  }
}

/**
 * Convierte un nodo XML en un objeto JS.
 * Maneja arrays si encuentra la misma etiqueta repetida.
 */
function parseXmlToObject(node) {
  if (!node) return null;

  const children = Array.from(node.children);

  // Nodo hoja (solo texto)
  if (children.length === 0) {
    const text = (node.textContent || "").trim();

    if (text === "true") return true;
    if (text === "false") return false;

    if (text !== "" && !isNaN(text)) return Number(text);

    return text;
  }

  const obj = {};

  for (const child of children) {
    if (child.nodeType !== 1) continue; // Solo elementos

    const key = child.localName || child.nodeName;
    const value = parseXmlToObject(child);

    if (obj[key]) {
      // Si ya existe la clave, lo convertimos en array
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
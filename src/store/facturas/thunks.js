import { createAsyncThunk } from '@reduxjs/toolkit';
import { 
  getfacturas, 
  getFacturasByUsuario, 
  getFacturaById,
  createFactura, 
  updateFactura, 
  deleteFactura 
} from './restCalls';

// ============================================================
// 🔵 FETCH ALL - Listar todas las facturas (Admin)
// ============================================================
export const fetchFacturas = createAsyncThunk(
  'facturas/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getfacturas();
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================================
// 🟣 FETCH BY USER - Listar facturas por usuario ⚠️ ESTE ES EL QUE FALLA
// ============================================================
export const fetchFacturasByUsuarioThunk = createAsyncThunk(
    'facturas/fetchByUsuario',
    async (idUsuario, { rejectWithValue }) => {
        try {
            const data = await getFacturasByUsuario(idUsuario);
            return data;
        } catch (err) {
            return rejectWithValue(err.message || 'Error al obtener facturas por usuario');
        }
    }
);

// ============================================================
// 🔍 FETCH BY ID - Obtener factura específica
// ============================================================
export const fetchFacturaByIdThunk = createAsyncThunk(
  'facturas/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await getFacturaById(id);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================================
// 🟢 CREATE - Crear nueva factura
// ============================================================
export const createFacturaThunk = createAsyncThunk(
  'facturas/create',
  async (body, { rejectWithValue }) => {
    try {
      const response = await createFactura(body);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================================
// 🔧 UPDATE - Actualizar factura
// ============================================================
export const updateFacturaThunk = createAsyncThunk(
  'facturas/update',
  async ({ id, body }, { rejectWithValue }) => {
    try {
      const response = await updateFactura(id, body);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================================
// 🔴 DELETE - Eliminar factura
// ============================================================
export const deleteFacturaThunk = createAsyncThunk(
  'facturas/delete',
  async (id, { rejectWithValue }) => {
    try {
      const success = await deleteFactura(id);
      return { success, idFactura: id };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);
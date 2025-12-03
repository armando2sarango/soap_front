import { createAsyncThunk } from '@reduxjs/toolkit';
// ✅ CORRECCIÓN: Los nombres de las funciones exportadas en restCalls son 'getCarritos', 'createCarrito', y 'deleteCarrito'
import * as carritoAPI from './restCalls'; 

// ============================================================
// 🔵 Traer carrito (Listar Items)
// Antes buscaba 'getcarrito', ahora usa 'getCarritos'
// ============================================================
export const fetchCarritos = createAsyncThunk(
  'carrito/fetchAll',
  async (idCarrito, { rejectWithValue }) => {
    try {
      // Usamos getCarritos, que trae la lista de ítems de un ID de carrito
      const data = await carritoAPI.getCarritos(idCarrito); 
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cargar el carrito');
    }
  }
);

// ============================================================
// 🟢 Crear Item (Agregar Vehículo)
// Antes buscaba 'createCarrito', usa 'createCarrito'
// ============================================================
export const createCarritoThunk = createAsyncThunk(
  'carrito/create',
  async (body, { rejectWithValue }) => {
    try {
      const data = await carritoAPI.createCarrito(body);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al agregar vehículo');
    }
  }
);

// ============================================================
// 🔴 Eliminar Item
// Antes buscaba 'deleteCarrito', usa 'deleteCarrito'
// ============================================================
export const deleteCarritoThunk = createAsyncThunk(
  'carrito/delete',
  async (id, { rejectWithValue }) => {
    try {
      const success = await carritoAPI.deleteCarrito(id);
      return { id, success }; 
    } catch (error) {
      return rejectWithValue(error.message || 'Error al eliminar vehículo');
    }
  }
);

// ❌ Eliminamos updateCarritoThunk que no está en tu API de Carrito
/*
export const updateCarritoThunk = createAsyncThunk(
  'carrito/update',
  async ({ id, body }, { rejectWithValue }) => {
    // Si tuvieras una función update, la llamarías aquí:
    // const data = await carritoAPI.updateCarrito(id, body);
    // return data;
    return rejectWithValue('Update no implementado para Carrito');
  }
);
*/
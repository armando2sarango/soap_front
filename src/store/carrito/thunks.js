// src/store/carrito/thunks.js

import { createAsyncThunk } from '@reduxjs/toolkit';
import * as carritoAPI from './restCalls'; 

// ============================================================
// 🔵 Traer carrito (detalle por IdCarrito)
// ============================================================
export const fetchCarritos = createAsyncThunk(
  'carrito/fetchAll',
  async (idCarrito, { rejectWithValue }) => {
    try {
      const data = await carritoAPI.getCarritos(idCarrito); 
      return data; // objeto: { IdCarrito, IdUsuario, FechaCreacion, Items, ... }
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cargar el carrito');
    }
  }
);

// ============================================================
// 🟢 Crear Item (Agregar Vehículo al carrito)
// ============================================================
export const createCarritoThunk = createAsyncThunk(
  'carrito/create',
  async (body, { rejectWithValue }) => {
    try {
      const data = await carritoAPI.createCarrito(body);
      return data; // { mensaje, idCarrito }
    } catch (error) {
      return rejectWithValue(error.message || 'Error al agregar vehículo');
    }
  }
);

// ============================================================
// 🔴 Eliminar Item del carrito
// ============================================================
export const deleteCarritoThunk = createAsyncThunk(
  'carrito/delete',
  async (id, { rejectWithValue }) => {
    try {
      const success = await carritoAPI.deleteCarrito(id);
      if (!success) {
        throw new Error('No se pudo eliminar el item del carrito.');
      }
      return id; // devolvemos SOLO el ID eliminado
    } catch (error) {
      return rejectWithValue(error.message || 'Error al eliminar vehículo');
    }
  }
);
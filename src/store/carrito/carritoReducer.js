// src/store/carrito/slice.js

import { createSlice } from '@reduxjs/toolkit';
import {
  fetchCarritos, createCarritoThunk, deleteCarritoThunk
} from './thunks';

const initialState = {
  items: [],          // Items del carrito
  carritoId: null,    // IdCarrito actual
  usuarioId: null,    // Dueño del carrito
  fechaCreacion: null,
  loading: false,
  error: null
};

const carritosSlice = createSlice({
  name: 'carritos',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // --- FETCH ---
      .addCase(fetchCarritos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarritos.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const carrito = action.payload || {};

        state.carritoId = carrito.IdCarrito || null;
        state.usuarioId = carrito.IdUsuario || null;
        state.fechaCreacion = carrito.FechaCreacion || null;
        state.items = Array.isArray(carrito.Items) ? carrito.Items : [];
      })
      .addCase(fetchCarritos.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error al cargar el carrito';
      })
      
      // --- CREATE (Agregar al carrito) ---
      .addCase(createCarritoThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(createCarritoThunk.fulfilled, (state, action) => {
        state.loading = false;
        const p = action.payload || {};
        state.carritoId = p.idCarrito || p.IdCarrito || state.carritoId;
      })
      .addCase(createCarritoThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error al agregar al carrito';
      })
      
      // --- DELETE ---
      .addCase(deleteCarritoThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteCarritoThunk.fulfilled, (state, action) => {
        state.loading = false;
        const deletedId = action.payload;
        state.items = state.items.filter(item => item.IdItem !== deletedId && item.id !== deletedId);
      })
      .addCase(deleteCarritoThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error al eliminar del carrito';
      });
  }
});

export const { clearError } = carritosSlice.actions;
export default carritosSlice.reducer;
import { createAsyncThunk } from '@reduxjs/toolkit';
import * as reservaAPI from './restCalls'; // Llama al archivo SOAP
const { 
    getReservas, 
    getReservaByIdUsuario, 
    createReserva, 
    updateEstado, 
    deleteReserva, 
    // ✅ FUNCIÓN FALTANTE
    updateReserva // Asegúrate de que esta función exista y se exporte desde restCalls.js
} = reservaAPI;
// ============================================================
// 🔵 Traer todas las reservas (Admin)
// ============================================================
export const fetchReservas = createAsyncThunk(
  'reserva/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await reservaAPI.getReservas(); 
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cargar reservas');
    }
  }
);

// ============================================================
// 🔵 Traer reservas de un usuario específico
// ============================================================
export const fetchReservasIdUsuario = createAsyncThunk(
  'reserva/fetchByUsuario',
  async (idUsuario, { rejectWithValue }) => {
    try {
      const data = await reservaAPI.getReservaByIdUsuario(idUsuario);
      return data;
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cargar reservas del usuario');
    }
  }
);

// ============================================================
// 🟢 CREAR RESERVA (PENDIENTE)
// ============================================================
export const createReservaThunk = createAsyncThunk(
  'reserva/create',
  async (body, { rejectWithValue }) => {
    try {
      const data = await reservaAPI.createReserva(body);
      // Data es { idReserva: 123 }
      return data; 
    } catch (error) {
      const mensajeError = error.message || 'Error desconocido al crear la reserva';
      return rejectWithValue(mensajeError);
    }
  }
);

// ============================================================
// 🔧 ACTUALIZAR ESTADO DE RESERVA
// ============================================================
export const updateEstadoReservaThunk = createAsyncThunk(
  'reserva/updateEstado',
  async ({ id, estado }, { rejectWithValue }) => {
    try {
      await reservaAPI.updateEstado(id, estado);
      return { id, estado }; // Devolvemos el ID y el nuevo estado
    } catch (error) {
      return rejectWithValue(error.message || 'Error al cambiar el estado');
    }
  }
);

// ============================================================
// 🔴 ELIMINAR RESERVA
// ============================================================
export const deleteReservaThunk = createAsyncThunk(
  'reserva/delete',
  async (id, { rejectWithValue }) => {
    try {
      await reservaAPI.deleteReserva(id);
      return id; 
    } catch (error) {
      return rejectWithValue(error.message || 'Error al eliminar la reserva');
    }
  }
);
export const updateReservaThunk = createAsyncThunk(
    'reserva/update',
    async ({ id, body }, { rejectWithValue }) => {
        try {
            // Llama a la nueva función de la API
            const data = await updateReserva(id, body);
            // Devolvemos el objeto actualizado
            return data; 
        } catch (error) {
            return rejectWithValue(error.message || 'Error al actualizar la reserva');
        }
    }
);
import { createSlice } from '@reduxjs/toolkit';
import { 
  fetchFacturas, 
  fetchFacturasByUsuarioThunk, // ⬅️ AGREGAR ESTE
  createFacturaThunk, 
  updateFacturaThunk, 
  deleteFacturaThunk 
} from './thunks';

const initialState = {
  facturas: [],
  loading: false,
  error: null
};

const facturasSlice = createSlice({
  name: 'facturas',
  initialState,
  reducers: {
    // ✅ Reducer para limpiar facturas cuando sea necesario
    clearFacturas: (state) => {
      state.facturas = [];
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // ============================================================
      // FETCH ALL
      // ============================================================
      .addCase(fetchFacturas.pending, (state) => { 
        state.loading = true; 
        state.error = null;
      })
      .addCase(fetchFacturas.fulfilled, (state, action) => {
        state.loading = false;
        state.facturas = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchFacturas.rejected, (state, action) => { 
        state.loading = false; 
        state.error = action.payload || action.error.message; 
      })
      
      // ============================================================
      // FETCH BY USER ⚠️ AGREGAR ESTOS CASOS
      // ============================================================
      .addCase(fetchFacturasByUsuarioThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFacturasByUsuarioThunk.fulfilled, (state, action) => {
        state.loading = false;
        // ⚠️ El payload tiene formato { data: [...] }
        const facturas = action.payload?.data || action.payload || [];
        state.facturas = Array.isArray(facturas) ? facturas : [];
      })
      .addCase(fetchFacturasByUsuarioThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      
      // ============================================================
      // CREATE
      // ============================================================
      .addCase(createFacturaThunk.pending, (state) => { 
        state.loading = true; 
      })
      .addCase(createFacturaThunk.fulfilled, (state) => { 
        state.loading = false; 
      })
      .addCase(createFacturaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      
      // ============================================================
      // UPDATE
      // ============================================================
      .addCase(updateFacturaThunk.pending, (state) => { 
        state.loading = true; 
      })
      .addCase(updateFacturaThunk.fulfilled, (state) => { 
        state.loading = false; 
      })
      .addCase(updateFacturaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      
      // ============================================================
      // DELETE
      // ============================================================
      .addCase(deleteFacturaThunk.pending, (state) => { 
        state.loading = true; 
      })
      .addCase(deleteFacturaThunk.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.success) {
           state.facturas = state.facturas.filter(f => f.IdFactura !== action.payload.idFactura);
        }
      })
      .addCase(deleteFacturaThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  }
});

export const { clearFacturas } = facturasSlice.actions;
export default facturasSlice.reducer;
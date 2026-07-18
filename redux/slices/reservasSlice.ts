import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Reserva } from "@/types/reserva";

interface ReservasState {
  lista: Reserva[];
  error: string | null;
}

const initialState: ReservasState = {
  lista: [],
  error: null,
};

const reservasSlice = createSlice({
  name: "reservas",
  initialState,
  reducers: {
    confirmarReserva: (state, action: PayloadAction<Reserva>) => {
      const nueva = action.payload;
      const ocupados = state.lista
        .filter(
          (r) =>
            r.estado === "Completada" &&
            r.peliculaCodigo === nueva.peliculaCodigo &&
            r.funcion === nueva.funcion &&
            r.sala === nueva.sala
        )
        .flatMap((r) => r.asientos);

      const choque = nueva.asientos.find((a) => ocupados.includes(a));
      if (choque) {
        state.error = `El asiento ${choque} ya está ocupado para esta función.`;
        return;
      }
      state.lista.unshift(nueva);
      state.error = null;
    },
    cancelarReserva: (state, action: PayloadAction<string>) => {
      const reserva = state.lista.find((r) => r.id === action.payload);
      if (reserva) {
        reserva.estado = "Cancelada";
      }
    },
    limpiarErrorReserva: (state) => {
      state.error = null;
    },
  },
});

export const { confirmarReserva, cancelarReserva, limpiarErrorReserva } =
  reservasSlice.actions;
export default reservasSlice.reducer;

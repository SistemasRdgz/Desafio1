import { createSlice } from "@reduxjs/toolkit";
import type { Sala } from "@/types/asiento";

interface SalasState {
  lista: Sala[];
}

const initialState: SalasState = {
  lista: [
    { id: "Sala 1", nombre: "Sala 1", filas: 8, columnas: 12 },
    { id: "Sala 2", nombre: "Sala 2", filas: 8, columnas: 12 },
    { id: "Sala 3", nombre: "Sala 3", filas: 8, columnas: 12 },
    { id: "Sala 4", nombre: "Sala 4", filas: 8, columnas: 12 },
    { id: "Sala 5", nombre: "Sala 5", filas: 8, columnas: 12 },
  ],
};

const salasSlice = createSlice({
  name: "salas",
  initialState,
  reducers: {},
});

export default salasSlice.reducer;

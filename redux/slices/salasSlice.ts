import { createSlice } from "@reduxjs/toolkit";
import type { Sala } from "@/types/asiento";

interface SalasState {
  lista: Sala[];
}

const initialState: SalasState = {
  lista: [
    { id: "Sala 1", nombre: "Sala 1", filas: 4, columnas: 5 },
    { id: "Sala 2", nombre: "Sala 2", filas: 4, columnas: 5 },
    { id: "Sala 3", nombre: "Sala 3", filas: 4, columnas: 5 },
  ],
};

const salasSlice = createSlice({
  name: "salas",
  initialState,
  reducers: {},
});

export default salasSlice.reducer;

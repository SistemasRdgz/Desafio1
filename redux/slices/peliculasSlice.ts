import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Pelicula } from "@/types/pelicula";

interface PeliculasState {
  lista: Pelicula[];
  error: string | null;
}

const initialState: PeliculasState = {
  lista: [
    {
      codigo: "P001",
      nombre: "Avengers: Endgame",
      genero: "Acción",
      duracion: 181,
      clasificacion: "TP",
      sala: "Sala 1",
      precio: 4.5,
      estado: "Disponible",
      funciones: ["14:00", "17:30", "20:30"],
    },
    {
      codigo: "P002",
      nombre: "The Lion King",
      genero: "Animación",
      duracion: 118,
      clasificacion: "TP",
      sala: "Sala 2",
      precio: 3.5,
      estado: "Disponible",
      funciones: ["13:00", "16:00"],
    },
    {
      codigo: "P003",
      nombre: "Batman Rising",
      genero: "Acción",
      duracion: 150,
      clasificacion: "B15",
      sala: "Sala 3",
      precio: 5.0,
      estado: "No disponible",
      funciones: ["19:00", "22:00"],
    },
  ],
  error: null,
};

function validarPelicula(
  peliculas: Pelicula[],
  pelicula: Pelicula,
  esEdicion: boolean
): string | null {
  if (!pelicula.nombre || pelicula.nombre.trim().length === 0) {
    return "El nombre de la película es obligatorio.";
  }
  if (pelicula.precio < 0) {
    return "El precio no puede ser negativo.";
  }
  const codigoDuplicado = peliculas.some(
    (p) => p.codigo === pelicula.codigo && (!esEdicion || true)
  );
  if (!esEdicion && codigoDuplicado) {
    return `Ya existe una película con el código ${pelicula.codigo}.`;
  }
  // Validar horarios repetidos en la misma sala (entre distintas películas)
  for (const horario of pelicula.funciones) {
    const conflicto = peliculas.some(
      (p) =>
        p.codigo !== pelicula.codigo &&
        p.sala === pelicula.sala &&
        p.funciones.includes(horario)
    );
    if (conflicto) {
      return `Ya existe una función a las ${horario} en ${pelicula.sala}.`;
    }
  }
  return null;
}

const peliculasSlice = createSlice({
  name: "peliculas",
  initialState,
  reducers: {
    agregarPelicula: (state, action: PayloadAction<Pelicula>) => {
      const errorMsg = validarPelicula(state.lista, action.payload, false);
      if (errorMsg) {
        state.error = errorMsg;
        return;
      }
      state.lista.push(action.payload);
      state.error = null;
    },
    editarPelicula: (state, action: PayloadAction<Pelicula>) => {
      const otras = state.lista.filter((p) => p.codigo !== action.payload.codigo);
      const errorMsg = validarPelicula(otras, action.payload, true);
      if (errorMsg) {
        state.error = errorMsg;
        return;
      }
      const index = state.lista.findIndex((p) => p.codigo === action.payload.codigo);
      if (index !== -1) {
        state.lista[index] = action.payload;
      }
      state.error = null;
    },
    eliminarPelicula: (state, action: PayloadAction<string>) => {
      state.lista = state.lista.filter((p) => p.codigo !== action.payload);
    },
    limpiarError: (state) => {
      state.error = null;
    },
  },
});

export const { agregarPelicula, editarPelicula, eliminarPelicula, limpiarError } =
  peliculasSlice.actions;
export default peliculasSlice.reducer;

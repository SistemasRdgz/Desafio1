export type Clasificacion = "TP" | "B" | "B15" | "C18";

export interface Pelicula {
  codigo: string;
  nombre: string;
  genero: string;
  duracion: number; // minutos
  clasificacion: Clasificacion;
  sala: string; // id de sala asignada
  precio: number;
  estado: "Disponible" | "No disponible";
  funciones: string[]; // horarios, ej. "14:00", "17:30"
  imagenUrl: string; // URL de la imagen de la película
}

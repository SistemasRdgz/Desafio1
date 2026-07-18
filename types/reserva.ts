export interface Cliente {
  nombre: string;
  email: string;
  telefono: string;
}

export interface Reserva {
  id: string;
  peliculaCodigo: string;
  peliculaNombre: string;
  sala: string;
  funcion: string; // horario
  asientos: string[]; // ids de asientos, ej ["A1","A2"]
  cantidadBoletos: number;
  total: number;
  cliente: Cliente;
  fecha: string; // ISO
  estado: "Completada" | "Cancelada";
}

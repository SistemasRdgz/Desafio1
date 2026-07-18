"use client";

import type { Pelicula } from "@/types/pelicula";

interface Props {
  pelicula: Pelicula;
  onEditar: (pelicula: Pelicula) => void;
  onEliminar: (codigo: string) => void;
}

export default function PeliculaFila({ pelicula, onEditar, onEliminar }: Props) {
  return (
    <tr>
      <td>{pelicula.codigo}</td>
      <td>{pelicula.nombre}</td>
      <td>{pelicula.genero}</td>
      <td>{pelicula.duracion} min</td>
      <td>{pelicula.clasificacion}</td>
      <td>{pelicula.sala}</td>
      <td>${pelicula.precio.toFixed(2)}</td>
      <td>
        <span
          className={`badge ${
            pelicula.estado === "Disponible" ? "disponible" : "no-disponible"
          }`}
        >
          {pelicula.estado}
        </span>
      </td>
      <td>
        <div className="row-actions">
          <button className="btn btn-sm" onClick={() => onEditar(pelicula)}>
            Editar
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => onEliminar(pelicula.codigo)}
          >
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  );
}

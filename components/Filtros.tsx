"use client";

import { useAppSelector } from "@/redux/hooks";

export interface FiltrosState {
  genero: string;
  clasificacion: string;
  sala: string;
  estado: string;
}

interface Props {
  filtros: FiltrosState;
  onChange: (filtros: FiltrosState) => void;
}

export default function Filtros({ filtros, onChange }: Props) {
  const peliculas = useAppSelector((s) => s.peliculas.lista);
  const salas = useAppSelector((s) => s.salas.lista);

  const generos = Array.from(new Set(peliculas.map((p) => p.genero))).sort();
  const clasificaciones = Array.from(
    new Set(peliculas.map((p) => p.clasificacion))
  ).sort();

  return (
    <>
      <select
        value={filtros.genero}
        onChange={(e) => onChange({ ...filtros, genero: e.target.value })}
        aria-label="Filtrar por género"
      >
        <option value="">Todos los géneros</option>
        {generos.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      <select
        value={filtros.clasificacion}
        onChange={(e) => onChange({ ...filtros, clasificacion: e.target.value })}
        aria-label="Filtrar por clasificación"
      >
        <option value="">Toda clasificación</option>
        {clasificaciones.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={filtros.sala}
        onChange={(e) => onChange({ ...filtros, sala: e.target.value })}
        aria-label="Filtrar por sala"
      >
        <option value="">Todas las salas</option>
        {salas.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre}
          </option>
        ))}
      </select>

      <select
        value={filtros.estado}
        onChange={(e) => onChange({ ...filtros, estado: e.target.value })}
        aria-label="Filtrar por estado"
      >
        <option value="">Todo estado</option>
        <option value="Disponible">Disponible</option>
        <option value="No disponible">No disponible</option>
      </select>
    </>
  );
}

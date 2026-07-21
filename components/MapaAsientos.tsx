"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/redux/hooks";

interface Props {
  salaId: string;
  peliculaCodigo: string;
  funcion: string;
  seleccionados: string[];
  onToggle: (asientoId: string) => void;
}

// 1. Ampliamos las filas disponibles hasta la H
const LETRAS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export default function MapaAsientos({
  salaId,
  peliculaCodigo,
  funcion,
  seleccionados,
  onToggle,
}: Props) {
  const sala = useAppSelector((s) => s.salas.lista.find((x) => x.id === salaId));
  const reservas = useAppSelector((s) => s.reservas.lista);

  const ocupados = useMemo(() => {
    const set = new Set<string>();
    for (const r of reservas) {
      if (
        r.estado === "Completada" &&
        r.sala === salaId &&
        r.peliculaCodigo === peliculaCodigo &&
        r.funcion === funcion
      ) {
        r.asientos.forEach((a) => set.add(a));
      }
    }
    return set;
  }, [reservas, salaId, peliculaCodigo, funcion]);

  if (!sala) return null;

  const filas = LETRAS.slice(0, sala.filas);

  return (
    <div>
      <div className="screen-label">Pantalla</div>
      <div className="screen-bar" />

      <div className="legend">
        <span>
          <span className="dot disponible" /> Disponible
        </span>
        <span>
          <span className="dot seleccionado" /> Seleccionado
        </span>
        <span>
          <span className="dot ocupado" /> Ocupado
        </span>
      </div>

      <div className="seat-grid">
        {filas.map((fila) => (
          <div className="seat-row" key={fila}>
            <span className="seat-row-label">{fila}</span>
            {Array.from({ length: sala.columnas }, (_, i) => i + 1).map((num) => {
              const id = `${fila}${num}`;
              const estaOcupado = ocupados.has(id);
              const estaSeleccionado = seleccionados.includes(id);
              const estado = estaOcupado
                ? "ocupado"
                : estaSeleccionado
                ? "seleccionado"
                : "disponible";
              return (
                <button
                  key={id}
                  type="button"
                  className={`seat ${estado}`}
                  disabled={estaOcupado}
                  onClick={() => onToggle(id)}
                  aria-label={`Asiento ${id} - ${estado}`}
                  // 2. Condicional para agregar margen y crear el pasillo central
                  style={{ marginRight: num === 6 ? '32px' : '0' }}
                >
                  {id}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
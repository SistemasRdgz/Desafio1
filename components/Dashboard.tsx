"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/redux/hooks";

export default function Dashboard() {
  const peliculas = useAppSelector((s) => s.peliculas.lista);
  const reservas = useAppSelector((s) =>
    s.reservas.lista.filter((r) => r.estado === "Completada")
  );
  const salas = useAppSelector((s) => s.salas.lista);

  const stats = useMemo(() => {
    const totalPeliculas = peliculas.length;
    const totalFunciones = peliculas.reduce(
      (acc, p) => acc + p.funciones.length,
      0
    );
    const totalBoletos = reservas.reduce((acc, r) => acc + r.cantidadBoletos, 0);
    const ingresos = reservas.reduce((acc, r) => acc + r.total, 0);

    const totalAsientos = salas.reduce((acc, s) => acc + s.filas * s.columnas, 0);
    const asientosOcupados = reservas.reduce(
      (acc, r) => acc + r.asientos.length,
      0
    );
    const asientosDisponibles = Math.max(totalAsientos - asientosOcupados, 0);

    const conteoPorPelicula = new Map<string, number>();
    for (const r of reservas) {
      conteoPorPelicula.set(
        r.peliculaNombre,
        (conteoPorPelicula.get(r.peliculaNombre) || 0) + r.cantidadBoletos
      );
    }
    let peliculaTop = "—";
    let max = 0;
    for (const [nombre, cantidad] of conteoPorPelicula.entries()) {
      if (cantidad > max) {
        max = cantidad;
        peliculaTop = nombre;
      }
    }

    return {
      totalPeliculas,
      totalFunciones,
      totalBoletos,
      ingresos,
      asientosDisponibles,
      asientosOcupados,
      peliculaTop,
    };
  }, [peliculas, reservas, salas]);

  return (
    <div>
      <h2 className="section-title">Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total películas</div>
          <div className="value">{stats.totalPeliculas}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total funciones</div>
          <div className="value">{stats.totalFunciones}</div>
        </div>
        <div className="stat-card">
          <div className="label">Boletos vendidos</div>
          <div className="value">{stats.totalBoletos}</div>
        </div>
        <div className="stat-card">
          <div className="label">Ingresos generados</div>
          <div className="value">${stats.ingresos.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="label">Asientos disponibles</div>
          <div className="value">{stats.asientosDisponibles}</div>
        </div>
        <div className="stat-card">
          <div className="label">Asientos ocupados</div>
          <div className="value">{stats.asientosOcupados}</div>
        </div>
        <div className="stat-card">
          <div className="label">Película más reservada</div>
          <div className="value small">{stats.peliculaTop}</div>
        </div>
      </div>
    </div>
  );
}

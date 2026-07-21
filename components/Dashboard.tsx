"use client";

import { useMemo } from "react";
import { useAppSelector } from "@/redux/hooks";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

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
    const ingresosPorPelicula = new Map<string, number>();

    for (const r of reservas) {
      // Conteo para la película más reservada
      conteoPorPelicula.set(
        r.peliculaNombre,
        (conteoPorPelicula.get(r.peliculaNombre) || 0) + r.cantidadBoletos
      );
      
      // Suma de ingresos para la gráfica
      ingresosPorPelicula.set(
        r.peliculaNombre,
        (ingresosPorPelicula.get(r.peliculaNombre) || 0) + r.total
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

    // Convertir el Map de ingresos a un arreglo para Recharts
    const datosGrafico = Array.from(ingresosPorPelicula.entries()).map(([name, ingresos]) => ({
      name,
      ingresos
    }));

    return {
      totalPeliculas,
      totalFunciones,
      totalBoletos,
      ingresos,
      asientosDisponibles,
      asientosOcupados,
      peliculaTop,
      datosGrafico,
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

      {/* Gráfico de Ingresos */}
      <div style={{ 
        marginTop: '30px', 
        background: 'var(--surface)', 
        padding: '24px', 
        borderRadius: 'var(--radius)', 
        border: '1px solid var(--border)', 
        boxShadow: 'var(--shadow)' 
      }}>
        <h3 style={{ 
          color: 'var(--gold)', 
          marginBottom: '24px', 
          fontSize: '15px', 
          textTransform: 'uppercase', 
          letterSpacing: '0.05em' 
        }}>
          Ingresos por Película
        </h3>
        
        {stats.datosGrafico.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px' }}>
            Aún no hay ventas para generar la gráfica.
          </div>
        ) : (
          <div style={{ width: '100%', height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.datosGrafico} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="var(--text-muted)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="var(--text-muted)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `$${value}`} 
                />
                <Tooltip
                  cursor={{ fill: 'rgba(232, 178, 61, 0.04)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--surface-2)', 
                    borderColor: 'var(--border)', 
                    borderRadius: '8px', 
                    color: 'var(--text)' 
                  }}
                  itemStyle={{ color: 'var(--teal)' }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Ingresos']}
                />
                <Bar 
                  dataKey="ingresos" 
                  fill="var(--teal)" 
                  radius={[4, 4, 0, 0]} 
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
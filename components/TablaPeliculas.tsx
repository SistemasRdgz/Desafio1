"use client";

import { useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { eliminarPelicula } from "@/redux/slices/peliculasSlice";
import type { Pelicula } from "@/types/pelicula";
import Buscador from "./Buscador";
import Filtros, { FiltrosState } from "./Filtros";
import PeliculaFila from "./PeliculaFila";
import FormularioPelicula from "./FormularioPelicula";

export default function TablaPeliculas() {
  const dispatch = useAppDispatch();
  const peliculas = useAppSelector((s) => s.peliculas.lista);

  const [busqueda, setBusqueda] = useState("");
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosState>({
    genero: "",
    clasificacion: "",
    sala: "",
    estado: "",
  });
  const [modalAbierto, setModalAbierto] = useState(false);
  const [peliculaEditando, setPeliculaEditando] = useState<Pelicula | null>(null);

  const peliculasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return peliculas.filter((p) => {
      const coincideTexto =
        !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        p.genero.toLowerCase().includes(texto) ||
        p.clasificacion.toLowerCase().includes(texto) ||
        p.sala.toLowerCase().includes(texto);

      const coincideGenero = !filtros.genero || p.genero === filtros.genero;
      const coincideClasificacion =
        !filtros.clasificacion || p.clasificacion === filtros.clasificacion;
      const coincideSala = !filtros.sala || p.sala === filtros.sala;
      const coincideEstado = !filtros.estado || p.estado === filtros.estado;
      const coincideDisponible = !soloDisponibles || p.estado === "Disponible";

      return (
        coincideTexto &&
        coincideGenero &&
        coincideClasificacion &&
        coincideSala &&
        coincideEstado &&
        coincideDisponible
      );
    });
  }, [peliculas, busqueda, filtros, soloDisponibles]);

  function abrirNuevaPelicula() {
    setPeliculaEditando(null);
    setModalAbierto(true);
  }

  function abrirEdicion(pelicula: Pelicula) {
    setPeliculaEditando(pelicula);
    setModalAbierto(true);
  }

  function eliminar(codigo: string) {
    if (confirm("¿Eliminar esta película? Esta acción no se puede deshacer.")) {
      dispatch(eliminarPelicula(codigo));
    }
  }

  return (
    <div>
      <h2 className="section-title">Gestión de Películas</h2>

      <div className="toolbar">
        <div className="toolbar-left">
          <Buscador valor={busqueda} onChange={setBusqueda} />
          <Filtros filtros={filtros} onChange={setFiltros} />
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              color: "var(--text-muted)",
            }}
          >
            <input
              type="checkbox"
              checked={soloDisponibles}
              onChange={(e) => setSoloDisponibles(e.target.checked)}
            />
            Solo disponibles
          </label>
        </div>
        <button className="btn btn-primary" onClick={abrirNuevaPelicula}>
          + Agregar Película
        </button>
      </div>

      <div className="table-wrap">
        {peliculasFiltradas.length === 0 ? (
          <div className="empty-state">
            No hay películas que coincidan con la búsqueda o filtros.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Género</th>
                <th>Duración</th>
                <th>Clasificación</th>
                <th>Sala</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {peliculasFiltradas.map((p) => (
                <PeliculaFila
                  key={p.codigo}
                  pelicula={p}
                  onEditar={abrirEdicion}
                  onEliminar={eliminar}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalAbierto && (
        <FormularioPelicula
          peliculaExistente={peliculaEditando}
          onCerrar={() => setModalAbierto(false)}
        />
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  agregarPelicula,
  editarPelicula,
  limpiarError,
} from "@/redux/slices/peliculasSlice";
import type { Clasificacion, Pelicula } from "@/types/pelicula";

interface Props {
  peliculaExistente: Pelicula | null;
  onCerrar: () => void;
}

const clasificaciones: Clasificacion[] = ["TP", "B", "B15", "C18"];

export default function FormularioPelicula({ peliculaExistente, onCerrar }: Props) {
  const dispatch = useAppDispatch();
  const salas = useAppSelector((s) => s.salas.lista);
  const error = useAppSelector((s) => s.peliculas.error);
  const esEdicion = !!peliculaExistente;

  const [form, setForm] = useState<Pelicula>(
    peliculaExistente ?? {
      codigo: "",
      nombre: "",
      genero: "",
      duracion: 90,
      clasificacion: "TP",
      sala: salas[0]?.id ?? "",
      precio: 0,
      estado: "Disponible",
      funciones: [],
      imagenUrl: "", // Inicialmente vacío
    }
  );
  
  const [horarioTemp, setHorarioTemp] = useState("");
  const [erroresLocales, setErroresLocales] = useState<string[]>([]);
  const [intentoRealizado, setIntentoRealizado] = useState(false);

  function agregarHorario() {
    if (horarioTemp && !form.funciones.includes(horarioTemp)) {
      setForm({ ...form, funciones: [...form.funciones, horarioTemp].sort() });
      setHorarioTemp("");
    }
  }

  function quitarHorario(h: string) {
    setForm({ ...form, funciones: form.funciones.filter((f) => f !== h) });
  }

  function onGuardar() {
    setErroresLocales([]);
    const nuevosErrores: string[] = [];

    // Validaciones locales obligatorias
    if (!form.codigo.trim()) {
      nuevosErrores.push("El código de la película es obligatorio.");
    }
    if (!form.nombre.trim()) {
      nuevosErrores.push("El nombre de la película es obligatorio.");
    }
    if (!form.genero.trim()) {
      nuevosErrores.push("El género es obligatorio.");
    }
    if (form.duracion <= 0) {
      nuevosErrores.push("La duración debe ser mayor a 0 minutos.");
    }
    // Validación de precio obligatorio y mayor a 0
    if (form.precio <= 0) {
      nuevosErrores.push("El precio debe ser mayor a 0.");
    }
    // Validación de funciones obligatorias
    if (form.funciones.length === 0) {
      nuevosErrores.push("Debes agregar al menos una función (horario).");
    }

    if (nuevosErrores.length > 0) {
      setErroresLocales(nuevosErrores);
      return;
    }

    // Si pasa las validaciones locales, se envía a Redux
    if (esEdicion) {
      dispatch(editarPelicula(form));
    } else {
      dispatch(agregarPelicula(form));
    }
    setIntentoRealizado(true);
  }

  useEffect(() => {
    if (intentoRealizado && !error && erroresLocales.length === 0) {
      onCerrar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intentoRealizado, error, erroresLocales]);

  return (
    <div className="modal-overlay modal-glass" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h3>{esEdicion ? "Editar Película" : "Agregar Película"}</h3>
          <button
            className="btn btn-sm"
            onClick={() => {
              dispatch(limpiarError());
              onCerrar();
            }}
          >
            ✕
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        {erroresLocales.length > 0 && (
          <div className="form-error">
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              {erroresLocales.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="form-grid">
          <div className="form-field">
            <label>Código</label>
            <input
              className="input"
              disabled={esEdicion}
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
              placeholder="Ej. P004"
            />
          </div>
          <div className="form-field">
            <label>Nombre</label>
            <input
              className="input"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Nombre de la película"
            />
          </div>
          <div className="form-field">
            <label>URL de Imagen</label>
            <input
              className="input"
              value={form.imagenUrl}
              onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
              placeholder="https://ejemplo.com/poster.jpg"
            />
          </div>
          <div className="form-field">
            <label>Género</label>
            <input
              className="input"
              value={form.genero}
              onChange={(e) => setForm({ ...form, genero: e.target.value })}
              placeholder="Acción, Comedia..."
            />
          </div>
          <div className="form-field">
            <label>Duración (min)</label>
            <input
              className="input"
              type="number"
              min={1}
              value={form.duracion}
              onChange={(e) =>
                setForm({ ...form, duracion: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-field">
            <label>Clasificación</label>
            <select
              value={form.clasificacion}
              onChange={(e) =>
                setForm({
                  ...form,
                  clasificacion: e.target.value as Clasificacion,
                })
              }
            >
              {clasificaciones.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Sala asignada</label>
            <select
              value={form.sala}
              onChange={(e) => setForm({ ...form, sala: e.target.value })}
            >
              {salas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Precio de entrada</label>
            <input
              className="input"
              type="number"
              min={0}
              step="0.01"
              value={form.precio}
              onChange={(e) =>
                setForm({ ...form, precio: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-field">
            <label>Estado</label>
            <select
              value={form.estado}
              onChange={(e) =>
                setForm({
                  ...form,
                  estado: e.target.value as Pelicula["estado"],
                })
              }
            >
              <option value="Disponible">Disponible</option>
              <option value="No disponible">No disponible</option>
            </select>
          </div>

          <div className="form-field full">
            <label>Funciones (horarios)</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                className="input"
                type="time"
                value={horarioTemp}
                onChange={(e) => setHorarioTemp(e.target.value)}
              />
              <button className="btn btn-sm" onClick={agregarHorario}>
                Añadir
              </button>
            </div>
            <div className="funcion-chip-row">
              {form.funciones.map((h) => (
                <span key={h} className="chip">
                  {h}{" "}
                  <button
                    className="btn btn-sm"
                    style={{ marginLeft: 6, padding: "0 6px" }}
                    onClick={() => quitarHorario(h)}
                  >
                    ✕
                  </button>
                </span>
              ))}
              {form.funciones.length === 0 && (
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
                  Sin horarios agregados.
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn" onClick={onCerrar}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={onGuardar}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
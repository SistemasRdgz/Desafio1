"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  cancelarReserva,
  confirmarReserva,
  limpiarErrorReserva,
} from "@/redux/slices/reservasSlice";
import type { Cliente } from "@/types/reserva";
import MapaAsientos from "./MapaAsientos";

export default function FormularioReserva() {
  const dispatch = useAppDispatch();
  const peliculasDisponibles = useAppSelector((s) =>
    s.peliculas.lista.filter((p) => p.estado === "Disponible")
  );
  const reservas = useAppSelector((s) => s.reservas.lista);
  const error = useAppSelector((s) => s.reservas.error);

  const [peliculaCodigo, setPeliculaCodigo] = useState<string | null>(null);
  const [funcion, setFuncion] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [asientos, setAsientos] = useState<string[]>([]);
  const [cliente, setCliente] = useState<Cliente>({
    nombre: "",
    email: "",
    telefono: "",
  });

  const pelicula = peliculasDisponibles.find((p) => p.codigo === peliculaCodigo);

  useEffect(() => {
    setFuncion(null);
    setAsientos([]);
  }, [peliculaCodigo]);

  useEffect(() => {
    setAsientos([]);
  }, [funcion]);

  useEffect(() => {
    dispatch(limpiarErrorReserva());
  }, [peliculaCodigo, funcion, dispatch]);

  function toggleAsiento(id: string) {
    setAsientos((prev) => {
      if (prev.includes(id)) return prev.filter((a) => a !== id);
      if (prev.length >= cantidad) return prev; // no exceder cantidad elegida
      return [...prev, id];
    });
  }

  const total = pelicula ? pelicula.precio * cantidad : 0;

  const puedeConfirmar =
    !!pelicula &&
    !!funcion &&
    asientos.length === cantidad &&
    cliente.nombre.trim().length > 0 &&
    cliente.email.trim().length > 0;

  function confirmar() {
    if (!pelicula || !funcion) return;
    dispatch(
      confirmarReserva({
        id: `V${Date.now()}`,
        peliculaCodigo: pelicula.codigo,
        peliculaNombre: pelicula.nombre,
        sala: pelicula.sala,
        funcion,
        asientos,
        cantidadBoletos: cantidad,
        total,
        cliente,
        fecha: new Date().toISOString(),
        estado: "Completada",
      })
    );
  }

  const historial = useMemo(
    () => [...reservas].sort((a, b) => (a.fecha < b.fecha ? 1 : -1)),
    [reservas]
  );

  return (
    <div>
      <h2 className="section-title">Venta de Entradas</h2>

      <div className="venta-grid">
        <div>
          <h3 style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}>
            1. Selecciona una película
          </h3>
          <div className="pelicula-pick-grid" style={{ marginBottom: 20 }}>
            {peliculasDisponibles.length === 0 && (
              <div className="empty-state">No hay películas disponibles.</div>
            )}
            {peliculasDisponibles.map((p) => (
              <div
                key={p.codigo}
                className={`pelicula-card ${
                  peliculaCodigo === p.codigo ? "selected" : ""
                }`}
                onClick={() => setPeliculaCodigo(p.codigo)}
              >
                <h3>{p.nombre}</h3>
                <div className="meta">
                  {p.genero} · {p.duracion} min · {p.clasificacion}
                  <br />
                  {p.sala} · ${p.precio.toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {pelicula && (
            <>
              <h3
                style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}
              >
                2. Selecciona la función
              </h3>
              <div className="funcion-chip-row">
                {pelicula.funciones.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`chip ${funcion === h ? "active" : ""}`}
                    onClick={() => setFuncion(h)}
                  >
                    {h}
                  </button>
                ))}
                {pelicula.funciones.length === 0 && (
                  <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
                    Esta película no tiene funciones registradas.
                  </span>
                )}
              </div>
            </>
          )}

          {pelicula && funcion && (
            <>
              <h3
                style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}
              >
                3. Cantidad de boletos
              </h3>
              <input
                className="input"
                type="number"
                min={1}
                max={10}
                value={cantidad}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(10, Number(e.target.value)));
                  setCantidad(val);
                  setAsientos([]);
                }}
                style={{ marginBottom: 20, maxWidth: 120 }}
              />

              <h3
                style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}
              >
                4. Elige tus asientos ({asientos.length}/{cantidad})
              </h3>
              <MapaAsientos
                salaId={pelicula.sala}
                peliculaCodigo={pelicula.codigo}
                funcion={funcion}
                seleccionados={asientos}
                onToggle={toggleAsiento}
              />
            </>
          )}
        </div>

        <div className="resumen">
          <h3>Resumen de compra</h3>

          {error && <div className="form-error">{error}</div>}

          <div className="resumen-row">
            <span>Película</span>
            <span>{pelicula?.nombre ?? "—"}</span>
          </div>
          <div className="resumen-row">
            <span>Función</span>
            <span>{funcion ?? "—"}</span>
          </div>
          <div className="resumen-row">
            <span>Asientos</span>
            <span>{asientos.length ? asientos.join(", ") : "—"}</span>
          </div>
          <div className="resumen-row total">
            <span>Total a pagar</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="form-field">
              <label>Nombre del cliente</label>
              <input
                className="input"
                value={cliente.nombre}
                onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input
                className="input"
                type="email"
                value={cliente.email}
                onChange={(e) => setCliente({ ...cliente, email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Teléfono</label>
              <input
                className="input"
                value={cliente.telefono}
                onChange={(e) =>
                  setCliente({ ...cliente, telefono: e.target.value })
                }
              />
            </div>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 8 }}
            disabled={!puedeConfirmar}
            onClick={confirmar}
          >
            Confirmar y Pagar
          </button>
        </div>
      </div>

      <div style={{ marginTop: 40 }}>
        <h2 className="section-title">Historial de Ventas</h2>
        {historial.length === 0 ? (
          <div className="empty-state">Aún no se han registrado ventas.</div>
        ) : (
          historial.map((r) => (
            <div className="historial-item" key={r.id}>
              <div className="info">
                <strong>{r.peliculaNombre}</strong>
                <br />
                {r.sala} · Función {r.funcion} · {r.asientos.join(", ")} ·{" "}
                {r.cliente.nombre}
                <br />${r.total.toFixed(2)} ·{" "}
                <span
                  style={{
                    color:
                      r.estado === "Completada" ? "var(--teal)" : "var(--red)",
                  }}
                >
                  {r.estado}
                </span>
              </div>
              {r.estado === "Completada" && (
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => dispatch(cancelarReserva(r.id))}
                >
                  Cancelar
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

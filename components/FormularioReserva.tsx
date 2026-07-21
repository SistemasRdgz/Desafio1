"use client";

import { useEffect, useMemo, useState, useRef } from "react";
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

  // Estados de validación y UX
  const [erroresValidacion, setErroresValidacion] = useState<string[]>([]);
  const [compraExitosa, setCompraExitosa] = useState(false);
  
  // Estado para el modal del ticket
  const [ticketActivo, setTicketActivo] = useState<any | null>(null);

  // Referencia para el scroll automático
  const historialRef = useRef<HTMLDivElement>(null);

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
      if (prev.length >= cantidad) return prev; 
      return [...prev, id];
    });
  }

  const total = pelicula ? pelicula.precio * cantidad : 0;

  function confirmar() {
    setErroresValidacion([]);
    setCompraExitosa(false);

    const nuevosErrores: string[] = [];

    if (!pelicula || !funcion) nuevosErrores.push("Debes seleccionar una película y su función.");
    if (asientos.length !== cantidad) nuevosErrores.push(`Falta seleccionar asientos. Elegiste ${cantidad} y tienes ${asientos.length}.`);
    if (!cliente.nombre.trim()) nuevosErrores.push("El nombre del cliente es obligatorio.");
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cliente.email.trim() || !emailRegex.test(cliente.email)) {
      nuevosErrores.push("Ingresa un correo electrónico válido.");
    }
    
    if (!cliente.telefono.trim() || cliente.telefono.length < 8) {
      nuevosErrores.push("Ingresa un número de teléfono válido (mínimo 8 dígitos).");
    }

    if (nuevosErrores.length > 0) {
      setErroresValidacion(nuevosErrores);
      return;
    }

    if (pelicula && funcion) {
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

      setCompraExitosa(true);
      setPeliculaCodigo(null);
      setFuncion(null);
      setCantidad(1);
      setAsientos([]);
      setCliente({ nombre: "", email: "", telefono: "" });

      setTimeout(() => {
        historialRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);

      setTimeout(() => {
        setCompraExitosa(false);
      }, 4000);
    }
  }

  // Función para generar e imprimir el ticket
  function imprimirTicket(reserva: any) {
    const ventanaTicket = window.open('', '_blank', 'width=400,height=600');
    if (!ventanaTicket) return;

    const contenido = `
      <html>
        <head>
          <title>Ticket de Venta - ${reserva.id}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; padding: 20px; color: #000; max-width: 300px; margin: 0 auto; }
            h2 { text-align: center; margin-bottom: 5px; }
            .divider { border-bottom: 1px dashed #000; margin: 15px 0; }
            .info-line { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 14px; }
            .center { text-align: center; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h2>CINEMA TICKET</h2>
          <div style="text-align: center; font-size: 12px;">Comprobante de acceso</div>
          <div class="divider"></div>
          <div class="info-line"><span>Ticket ID:</span> <span>${reserva.id}</span></div>
          <div class="info-line"><span>Fecha:</span> <span>${new Date(reserva.fecha).toLocaleDateString()}</span></div>
          <div class="info-line"><span>Hora:</span> <span>${new Date(reserva.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></div>
          <div class="divider"></div>
          <div style="margin-bottom: 5px;"><strong>Película:</strong> ${reserva.peliculaNombre}</div>
          <div class="info-line"><span>Sala:</span> <span>${reserva.sala}</span></div>
          <div class="info-line"><span>Función:</span> <span>${reserva.funcion}</span></div>
          <div class="info-line"><span>Asientos:</span> <span>${reserva.asientos.join(", ")}</span></div>
          <div class="divider"></div>
          <div style="margin-bottom: 5px;"><strong>Cliente:</strong> ${reserva.cliente.nombre}</div>
          <div class="info-line"><span>Boletos:</span> <span>${reserva.cantidadBoletos}</span></div>
          <div class="info-line" style="font-weight: bold; font-size: 16px; margin-top: 10px;">
            <span>TOTAL:</span> <span>$${reserva.total.toFixed(2)}</span>
          </div>
          <div class="divider"></div>
          <div class="center">
            ¡Gracias por su compra!<br>
            Presente este ticket en la entrada.
          </div>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `;
    ventanaTicket.document.write(contenido);
    ventanaTicket.document.close();
  }

  const historial = useMemo(
    () => [...reservas].sort((a, b) => (a.fecha < b.fecha ? 1 : -1)),
    [reservas]
  );

  return (
    <div>
      <h2 className="section-title">Venta de Entradas</h2>

      <div className="venta-grid">
        {/* Lado izquierdo: Selección */}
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
                className={`pelicula-card ${peliculaCodigo === p.codigo ? "selected" : ""}`}
                onClick={() => setPeliculaCodigo(p.codigo)}
              >
                {p.imagenUrl && (
                  <img 
                    src={p.imagenUrl} 
                    alt={p.nombre} 
                    style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '4px', marginBottom: '8px' }} 
                  />
                )}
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
              <h3 style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}>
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
              </div>
            </>
          )}

          {pelicula && funcion && (
            <>
              <h3 style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}>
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

              <h3 style={{ marginBottom: 10, fontSize: 15, color: "var(--text-muted)" }}>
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

        {/* Lado derecho: Resumen */}
        <div className="resumen">
          <h3>Resumen de compra</h3>

          {error && <div className="form-error">{error}</div>}

          {erroresValidacion.length > 0 && (
            <div className="form-error">
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {erroresValidacion.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          {compraExitosa && (
            <div style={{
              background: 'rgba(58, 166, 160, 0.15)',
              border: '1px solid var(--teal)',
              color: 'var(--teal)',
              padding: '12px',
              borderRadius: '8px',
              marginBottom: '14px',
              fontWeight: 'bold',
              textAlign: 'center'
            }}>
              ¡Compra realizada con éxito!
            </div>
          )}

          <div className="resumen-row"><span>Película</span><span>{pelicula?.nombre ?? "—"}</span></div>
          <div className="resumen-row"><span>Función</span><span>{funcion ?? "—"}</span></div>
          <div className="resumen-row"><span>Asientos</span><span>{asientos.length ? asientos.join(", ") : "—"}</span></div>
          <div className="resumen-row total"><span>Total a pagar</span><span>${total.toFixed(2)}</span></div>

          <div style={{ marginTop: 16 }}>
            <div className="form-field">
              <label>Nombre del cliente</label>
              <input className="input" value={cliente.nombre} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input className="input" type="email" value={cliente.email} onChange={(e) => setCliente({ ...cliente, email: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Teléfono</label>
              <input className="input" value={cliente.telefono} onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })} />
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: "100%", marginTop: 8 }} onClick={confirmar}>
            Confirmar y Pagar
          </button>
        </div>
      </div>

      {/* Tabla del Historial de Ventas */}
      <div style={{ marginTop: 40 }} ref={historialRef}>
        <h2 className="section-title">Historial de Ventas</h2>
        {historial.length === 0 ? (
          <div className="empty-state">Aún no se han registrado ventas.</div>
        ) : (
          <div style={{ overflowX: 'auto', backgroundColor: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>ID Venta</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Fecha y Hora</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Cliente</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Película</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Función</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Boletos</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Monto</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500' }}>Estado</th>
                  <th style={{ padding: '12px 16px', fontWeight: '500', textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '12px 16px' }}>{r.id}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {new Date(r.fecha).toLocaleDateString()} <br />
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(r.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>{r.cliente.nombre}</td>
                    <td style={{ padding: '12px 16px' }}>{r.peliculaNombre}</td>
                    <td style={{ padding: '12px 16px' }}>{r.funcion}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>{r.cantidadBoletos}</td>
                    <td style={{ padding: '12px 16px' }}>${r.total.toFixed(2)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: r.estado === "Completada" ? 'rgba(58, 166, 160, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: r.estado === "Completada" ? 'var(--teal)' : 'var(--red)',
                        border: `1px solid ${r.estado === "Completada" ? 'var(--teal)' : 'var(--red)'}`
                      }}>
                        {r.estado}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      {/* Botón Detalles */}
                      <button
                        title="Ver Detalle"
                        onClick={() => setTicketActivo(r)}
                        style={{ padding: '4px 8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', color: 'var(--text)' }}
                      >
                        📄
                      </button>
                      {/* Botón Cancelar */}
                      {r.estado === "Completada" && (
                        <button
                          title="Cancelar Venta"
                          onClick={() => dispatch(cancelarReserva(r.id))}
                          style={{ padding: '4px 8px', backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '4px', cursor: 'pointer', color: 'var(--red)' }}
                        >
                          ✖
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Detalle de Venta (Flotante) */}
      {ticketActivo && (
        <div className=" modal-overlay modal-glass" style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'var(--surface)', padding: '20px', borderRadius: '8px', width: '320px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '15px' }}>DETALLE DE VENTA</h3>
              <button 
                onClick={() => setTicketActivo(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--text-muted)' }}
              >
                ✕
              </button>
            </div>
            
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', alignItems: 'center' }}>
               <div style={{ width: '50px', height: '50px', backgroundColor: 'var(--surface-2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', border: '1px solid var(--border)' }}>
                 👤
               </div>
               <div>
                 <div style={{ height: '8px', width: '120px', backgroundColor: 'var(--surface-2)', marginBottom: '8px', borderRadius: '4px' }}></div>
                 <div style={{ height: '8px', width: '160px', backgroundColor: 'var(--surface-2)', marginBottom: '8px', borderRadius: '4px' }}></div>
                 <div style={{ height: '8px', width: '90px', backgroundColor: 'var(--surface-2)', borderRadius: '4px' }}></div>
               </div>
            </div>
            
            <div style={{ marginBottom: '20px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <p style={{ margin: '0 0 4px 0', color: 'var(--text)' }}><strong>Cliente:</strong> {ticketActivo.cliente.nombre}</p>
              <p style={{ margin: '0 0 4px 0' }}><strong>Película:</strong> {ticketActivo.peliculaNombre}</p>
              <p style={{ margin: '0 0 4px 0' }}><strong>Asientos:</strong> {ticketActivo.asientos.join(", ")}</p>
              <p style={{ margin: '0' }}><strong>Total:</strong> ${ticketActivo.total.toFixed(2)}</p>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '10px', backgroundColor: '#1d4ed8', border: 'none', fontWeight: 'bold' }} 
              onClick={() => imprimirTicket(ticketActivo)}
            >
              REIMPRIMIR TICKET
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
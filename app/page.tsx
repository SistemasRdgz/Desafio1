"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import TablaPeliculas from "@/components/TablaPeliculas";
import FormularioReserva from "@/components/FormularioReserva";

type Tab = "dashboard" | "peliculas" | "ventas";

export default function Home() {
  const [tab, setTab] = useState<Tab>("dashboard");

  return (
    <div className="app-shell">
      <header className="marquee">
        <div className="marquee-title">MultiCinema V2.0</div>
        <div className="marquee-sub">
          Sistema UDB - Desafio 1
        </div>
      </header>

      <nav className="tabs">
        <button
          className={`tab-btn ${tab === "dashboard" ? "active" : ""}`}
          onClick={() => setTab("dashboard")}
        >
          Inicio
        </button>
        <button
          className={`tab-btn ${tab === "peliculas" ? "active" : ""}`}
          onClick={() => setTab("peliculas")}
        >
          Películas
        </button>
        <button
          className={`tab-btn ${tab === "ventas" ? "active" : ""}`}
          onClick={() => setTab("ventas")}
        >
          Ventas
        </button>
      </nav>

      <main className="content">
        {tab === "dashboard" && <Dashboard />}
        {tab === "peliculas" && <TablaPeliculas />}
        {tab === "ventas" && <FormularioReserva />}
      </main>
    </div>
  );
}

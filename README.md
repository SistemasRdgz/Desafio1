# CineFlow — Sistema de Gestión de Venta de Entradas para un Cine

Proyecto para el Primer Desafío Práctico (Diseño y Programación de Software
Multiplataforma). Construido con **Next.js (App Router) + React + TypeScript +
Redux Toolkit**, sin backend ni servicios externos: todo el estado vive en el
store de Redux, en memoria del navegador.

## Cómo correrlo en VS Code

1. Descomprime el proyecto y ábrelo en VS Code.
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Levanta el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre http://localhost:3000

## Estructura

```
app/            layout, providers (Redux), page principal, estilos
components/     Dashboard, TablaPeliculas, PeliculaFila, FormularioPelicula,
                FormularioReserva, MapaAsientos, Buscador, Filtros
redux/          store, hooks tipados y slices (peliculas, reservas, salas)
types/          tipos de Pelicula, Reserva, Asiento/Sala
```

## Qué implementa

- **Módulo 1 — Películas**: agregar, editar, eliminar, buscar por nombre
  (mientras se escribe), filtrar por género/clasificación/sala/estado, y
  mostrar solo disponibles.
- **Módulo 2 — Reserva de boletos**: selección de película → función →
  cantidad → asientos → cálculo automático del total → confirmación. No deja
  reservar un asiento ya ocupado para esa función.
- **Módulo 3 — Asientos**: cada sala tiene su propia distribución; el estado
  (disponible/seleccionado/ocupado) se refleja al instante vía Redux.
- **Módulo 4 — Dashboard**: totales de películas, funciones, boletos
  vendidos, asientos disponibles/ocupados, ingresos y película más reservada.
- **Módulo 5 y 6 — Búsqueda y filtros**: integrados en la pestaña Películas.
- **Validaciones**: código de película duplicado, asiento ocupado, horario
  repetido en la misma sala, precios negativos, nombre vacío, y mensajes de
  error visibles en la interfaz.

## Notas para la entrega

- Pendiente de tu parte: crear el repositorio Git, hacer commits
  descriptivos y frecuentes, y subirlo con un enlace público (según las
  indicaciones del desafío).
- Puedes ajustar los datos iniciales de ejemplo en
  `redux/slices/peliculasSlice.ts` y `redux/slices/salasSlice.ts`.

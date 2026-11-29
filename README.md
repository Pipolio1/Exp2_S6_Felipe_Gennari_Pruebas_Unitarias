# Agencia de Viajes — Semana 6

Aplicación React de una **agencia de viajes** que integra dos tipos de API mock con
[Mock Service Worker (MSW)](https://mswjs.io/): una **API REST** para listar destinos
y una **API GraphQL** para consultar vuelos y hoteles de cada destino. La navegación
se implementa con **React Router**.

**Demo en vivo:** https://pipolio1.github.io/Exp2_S6_Felipe_Gennari_Pruebas_Unitarias/

## Características

- **API REST mock** (`GET /api/destinos`): lista los destinos disponibles con país,
  descripción y actividades populares.
- **API GraphQL mock** (`POST /graphql`, operación `GetDestinoDetalle`): una sola
  consulta devuelve los vuelos y hoteles del destino seleccionado, con precios y
  disponibilidad, fechas de salida y regreso para los vuelos y fechas de entrada
  y salida (período de disponibilidad) para los hoteles — el cliente define los
  campos exactos que necesita, evitando over-fetching y múltiples solicitudes.
- **Flujo de planificación**: el usuario elige un destino en la portada (o en la
  barra de navegación) y luego alterna entre las pestañas **Vuelos** y **Hoteles**.
- Navegación con React Router: home con destinos, vista por destino y página 404.
- Manejo de estado con `useState`/`useEffect` (hook `useFetch` y pestañas),
  indicador de carga en cada petición y estados vacíos (p. ej. Sídney).
- Manejo de errores: códigos HTTP en REST y campo `errors` en GraphQL, con
  mensajes claros, botón de reintento (oculto cuando el destino no existe) y
  opción de volver al inicio.
- Optimización: caché en memoria con expiración (5 min), deduplicación de
  peticiones en curso, invalidación al reintentar y `AbortController` para
  cancelar peticiones obsoletas.
- Interfaz responsiva: media queries para pantallas pequeñas (< 640px).

## Requisitos

- Node.js 18+

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

Abrir http://localhost:5173

## Build de producción

```bash
npm run build
```

## Desplegar en GitHub Pages

```bash
npm run deploy
```

Publica `dist/` en la rama `gh-pages`. Los mocks de MSW también funcionan en
producción, por lo que la demo responde las solicitudes REST y GraphQL sin backend.

## Pruebas unitarias (Semana 6)

La aplicación incluye pruebas unitarias con **Jest** y **React Testing Library**,
y respuestas mock con **MSW** (`setupServer` de `msw/node`) que cubren todas las
integraciones con el backend: la API REST (`GET /api/destinos`) y la API GraphQL
(`POST /graphql`, operación `GetDestinoDetalle`).

```bash
npm test              # ejecuta las pruebas
npm run test:coverage # ejecuta las pruebas con reporte de cobertura
```

Cobertura actual: **88% de sentencias, 93% de funciones y 92% de líneas**
(sobre el 50% exigido en los tres aspectos). El umbral mínimo (50%) está
configurado en `jest.config.cjs`, por lo que la cobertura se verifica en cada
ejecución.

Las pruebas están organizadas en carpetas `__tests__/` junto a cada módulo:

- `services/__tests__/`: caché en memoria (TTL, invalidación, deduplicación),
  API REST (éxito, 404, 500, JSON inválido, error de red) y API GraphQL
  (éxito, destino inexistente → 404 desde el campo `errors`, error HTTP, red).
- `hooks/__tests__/useFetch.test.jsx`: estados de carga/error/datos, reintento
  con invalidación y compartición de peticiones en curso.
- `components/__tests__/`: tarjetas de destino/vuelo/hotel, spinner, mensaje de
  error (reintento oculto ante 404) y barra de navegación.
- `pages/__tests__/`: portada (carga, catálogo, error + reintento), detalle de
  destino (alternar pestañas Vuelos/Hoteles, estado vacío de Sídney, destino
  inexistente) y página 404, además de las rutas de `App`.

Los escenarios se controlan con `server.use()` en cada prueba, lo que las hace
deterministas a pesar del fallo 500 aleatorio que simula el mock de GraphQL.

## Pruebas en distintos navegadores

La aplicación fue probada en **Google Chrome**, **Mozilla Firefox** y
**Microsoft Edge** (versiones actuales), verificando:

- Carga de destinos (REST) y detalle de vuelos/hoteles (GraphQL) sin errores.
- Navegación fluida entre rutas, incluida la página 404 y el botón de reintento.
- Diseño responsivo con el modo de dispositivo de las DevTools (móvil y escritorio).
- Compatibilidad del Service Worker de MSW (requiere HTTPS o localhost, condición
  cumplida en desarrollo y en GitHub Pages).

## Estructura

```
src/
├── mocks/        # MSW: datos, handlers REST y GraphQL, worker
├── services/     # api.js (REST), graphql.js (GraphQL), cache.js (caché)
├── hooks/        # useFetch: estados de carga/error, caché y reintento
├── components/   # Navbar, DestinoCard, VueloCard, HotelCard,
│                 # LoadingSpinner, ErrorMessage
└── pages/        # HomePage, DestinoPage, NotFoundPage
```

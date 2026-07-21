# English OS

English OS es una PWA mobile-first para estudiar inglés con tarjetas, repetición espaciada, gramática A1–C2, práctica por habilidades, banco de errores y recomendaciones explicables. Funciona de inmediato en modo local y cambia a Supabase cuando se configuran las variables públicas del proyecto.

## Arquitectura

- Cliente único: Vite + JavaScript ES modules, sin React ni un segundo frontend.
- Persistencia local: `localStorage` para el snapshot de demostración e IndexedDB para entidades, caché y outbox.
- Nube: Supabase Auth, PostgreSQL con RLS, Storage privado/público y Edge Function `ai-router`.
- Offline: Service Worker para el shell y datos consultados; mutaciones con `client_mutation_id`.
- Estudio: scheduler determinista y versionado `sm2-v1`.

## Inicio rápido

Requisitos: Node.js 20 o superior.

```bash
npm ci
npm run dev
```

Abrí la URL mostrada por Vite. Sin `.env`, la aplicación usa datos locales de demostración y todas las funciones principales se pueden recorrer.

## Scripts

```bash
npm run dev              # desarrollo
npm run build            # build estático reproducible
npm run preview          # vista previa de dist
npm run lint             # calidad estática
npm test                 # unit + integration
npm run test:e2e         # recorrido Playwright en iPhone y desktop
npm run verify           # gate integral
npm run test:secrets     # escaneo local de secretos
npm run verify:catalog   # integridad de los 72 temas A1–C2
```

## Supabase

1. Creá un proyecto y copiá `.env.example` como `.env`.
2. Usá la URL y la clave **publishable** del proyecto; nunca uses `service_role` en el navegador.
3. Aplicá las migraciones en `supabase/migrations` en orden y luego `supabase/seed.sql`.
4. Configurá `AI_PROVIDER_API_KEY`, `AI_PROVIDER_URL`, `AI_MODEL` y `AI_DAILY_REQUEST_LIMIT` como secretos de Edge Functions.
5. Desplegá `ai-router` conservando la validación JWT.

Las migraciones incluyen grants explícitos para el Data API, RLS por propietario, índices sobre columnas de políticas y buckets con rutas privadas por usuario.

## Estructura principal

```text
src/app              Shell e interacciones
src/features         Inicio, gramática, práctica, biblioteca, estudio y progreso
src/scheduler        Estrategia SM-2 v1
src/adaptive         Dominio, errores y recomendaciones
src/db + src/sync    IndexedDB, outbox e idempotencia
src/api              Supabase y Edge Functions
supabase/migrations  Esquema, RLS, Storage, funciones e índices
tests                Unit, integration y E2E
docs                 Contratos, decisiones, seguridad y estado
```

## Despliegue

El workflow `deploy.yml` publica `dist` en GitHub Pages. Configurá las variables públicas como secretos/variables del workflow si querés activar Supabase. La aplicación usa rutas hash, por lo que funciona bajo un subpath de Pages.

## Seguridad

- No se interpola contenido de usuario sin escapado.
- La Edge Function valida operación, tamaño y salida estructurada.
- El frontend no contiene claves privadas ni secrets de IA.
- `review_logs` es append-only para clientes autenticados.
- Cada tabla expuesta tiene grants explícitos y RLS.

Consultá [docs/SECURITY.md](docs/SECURITY.md) y [LEEME-PRIMERO.txt](LEEME-PRIMERO.txt) antes de conectar datos reales.

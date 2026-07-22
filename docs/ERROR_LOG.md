# Registro de problemas

| Fecha | Problema | Causa | Resolución | Regresión evitada por |
|---|---|---|---|---|
| 2026-07-21 | npm no pudo crear su caché global | Restricción de escritura fuera del workspace | Usar caché aislada en `work/npm-cache` | Instalación reproducible sin permisos amplios |
| 2026-07-21 | Descarga npm interrumpida | Corte transitorio de red | Reintento acotado con backoff de npm | Lockfile fijado y `npm ci` en CI |
| 2026-07-21 | Multimedia local lenta en WebKit | Clonado de `File` dentro de IndexedDB | Persistir `ArrayBuffer` y reconstruir `Blob` al reproducir | E2E multimedia en iPhone/WebKit y desktop |

Los problemas de credenciales externas no se registran como defectos de código; aparecen como limitaciones verificables en `BUILD_STATE.md`.

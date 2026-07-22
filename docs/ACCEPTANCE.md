# Criterios de aceptación

## Producto

- [x] Cinco áreas principales y rutas restaurables.
- [x] Biblioteca con seis tipos de tarjeta, búsqueda, filtros, edición y Kanban.
- [x] Importación en dos pasos, errores por ruta, duplicados y exportación v1.0.
- [x] Scheduler `sm2-v1`, cuatro ratings, review inmutable y undo auditable.
- [x] Catálogo con 72 temas reales A1–C2 y ejercicios.
- [x] Speaking, writing, listening, reading, conversación y traducción con tres actividades cada uno.
- [x] Banco de errores, dominio, recomendaciones y progreso.
- [x] Loading, error, empty y offline reutilizables.
- [x] Shell PWA, manifest, iconos y Service Worker.

## Datos y seguridad

- [x] Ocho migraciones numeradas, grants explícitos, RLS e índices.
- [x] Buckets privado/público con MIME y tamaño restringidos.
- [x] IndexedDB, outbox y `client_mutation_id`.
- [x] Edge Function con JWT, cuota, timeout, schema, uso mínimo y mock.
- [x] `.env.example` sin secretos y escaneo de bundle/repo.

## Verificación local

- [x] `npm run verify` en verde: lint, secretos, catálogo, 16 tests, build y 14 E2E.
- [x] Revisión visual y funcional en emulación iPhone/WebKit y escritorio/Chromium.
- [x] ZIP reproducible sin `node_modules`, cachés ni secretos.

## Verificación externa necesaria

- [ ] Migraciones y RLS comprobadas contra un proyecto Supabase real con dos usuarios.
- [ ] Login, recuperación, Storage privado y Edge Function comprobados en nube.
- [ ] Deploy real de GitHub Pages.
- [ ] Instalación y recorrido offline/online en un iPhone físico.

Los cuatro puntos externos requieren credenciales, autorización o hardware que no forma parte del repositorio.

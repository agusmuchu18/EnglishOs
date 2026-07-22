# Build state

Última actualización: 2026-07-21

| Fase | Estado | Evidencia |
|---|---|---|
| 0. Orquestación | completed | Contratos, decisiones, aceptación, error log y scripts estándar. |
| 1. Bootstrap PWA | completed | Vite, manifest, Service Worker, diseño mobile-first y CI. |
| 2. Supabase | completed-local | Migraciones 001–008, grants, RLS, Storage, índices y seed; falta prueba contra proyecto real. |
| 3. Auth y onboarding | completed-local | Adaptador Auth y perfil/rutina local; falta recorrido con Auth real. |
| 4. Shell | completed | Cinco rutas, navegación, estados, dark mode, safe areas y componentes. |
| 5. Biblioteca | completed | Mazos, seis tipos, Kanban, búsqueda, edición, multimedia preparada. |
| 6. Importación | completed | Schema 1.0, preview, duplicados, export y round-trip. |
| 7. Estudio | completed | `sm2-v1`, cola, sesión, cuatro ratings, undo y resumen. |
| 8. Offline/sync | completed-local | Service Worker, IndexedDB, outbox e idempotencia; falta servidor real para prueba cruzada. |
| 9. Gramática | completed | 72 temas A1–C2 con estructura y ejercicio, validador automático. |
| 10. Habilidades | completed-local | Seis módulos × tres actividades, intento persistente y fallback escrito. |
| 11. Adaptación | completed | Dominio, error status, prioridades y práctica mixta. |
| 12. IA segura | completed-local | `ai-router`, JWT, cuota, timeout, schemas, review-first y mock; falta proveedor real. |
| 13. Progreso | completed | KPI derivados, CEFR, habilidades, errores, racha y accesibilidad. |
| 14. Calidad | completed-local | `npm run verify` en verde: 16 tests unit/integration, 14 E2E en iPhone/desktop, axe, secretos, catálogo y build. |
| 15. Entrega | completed-local | README, guía, CI/deploy, release docs, `dist` y ZIP reproducible; publicación y prueba física quedan como gates externos. |

`completed-local` significa que el código y su fallback están terminados, pero el gate que depende de una cuenta externa todavía debe ejecutarse con credenciales reales.

# Matriz de pruebas

| Capa | Cobertura | Comando | Gate |
|---|---|---|---|
| Dominio | SM-2, cola, dominio, errores, recomendaciones, JSON | `npm test` | Sí |
| Integración local | IndexedDB y shell | `npm run test:integration` | Sí |
| E2E | Navegación, review, CRUD, importación, offline | `npm run test:e2e` | Sí |
| Accesibilidad | axe crítico, landmark, teclado y overflow móvil | `npm run test:e2e` | Sí |
| Contenido | 72 temas y campos obligatorios | `npm run verify:catalog` | Sí |
| Seguridad | Escaneo de secretos + RLS/Storage SQL | `npm run test:secrets` + Supabase real | Sí |
| Build | Bundle Vite estático | `npm run build` | Sí |
| Manual móvil | Safari, instalación, micrófono, offline/reconexión | checklist de release | Sí externo |

La prueba de Supabase real debe añadir RLS multiusuario, constraints, Storage firmado, recuperación de contraseña, cuota y proveedor caído.

Última ejecución local: 16 tests unit/integration y 14 recorridos E2E aprobados en WebKit con viewport de iPhone y Chromium desktop.

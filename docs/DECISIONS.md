# Decisiones de arquitectura

| Área | Decisión fija | Motivo |
|---|---|---|
| Cliente | Vite + JavaScript ES modules | Respeta el roadmap y mantiene una sola PWA. |
| Rutas | Hash routing | Evita 404 bajo subpaths de GitHub Pages. |
| Datos | Supabase como fuente de verdad; modo local demostrable | Permite desarrollar sin credenciales y activar nube sin reescritura. |
| Scheduler | `sm2-v1` auditable | Transiciones deterministas y versionadas. |
| Offline | IndexedDB + outbox append-only | Conserva mutaciones y evita reviews duplicadas. |
| Conflictos | Comparar `base_updated_at`; conflicto visible | No se permite pérdida silenciosa. |
| IA | Edge Function autenticada + JSON validado + revisión humana | Las claves no llegan al navegador. |
| Contenido | 72 temas A1–C2 en catálogo versionado | Ningún nivel queda como placeholder. |
| Privacidad | No registrar texto/audio sensible en telemetría ni `ai_usage` | Minimización de datos. |
| Multimedia | Objetos separados del manifest JSON | Evita backups gigantes y datos inline. |

## SM-2 v1

- Estados: `new`, `learning`, `review`, `relearning`, `suspended`.
- Ratings: `again`, `hard`, `good`, `easy`.
- Pasos iniciales: 1 min, 6 min, 10 min, graduación a 1 día y easy a 4 días.
- Review: hard `interval×1.2`; good `interval×ease`; easy `interval×ease×1.3`.
- Ease inicial 2.5; límites 1.30–3.00; ajustes −0.20/−0.15/0/+0.15.
- `again` en review entra en relearning a 10 min y suma lapse.

## Exclusiones explícitas

- La primera versión de speaking evalúa formulación, gramática, vocabulario y naturalidad; no puntúa pronunciación fina.
- Las notificaciones son opt-in y no bloquean el uso.
- Flutter y el panel editorial pertenecen a expansión P2, no a la única PWA actual.

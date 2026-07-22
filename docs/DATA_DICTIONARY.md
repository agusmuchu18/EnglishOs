# Diccionario de datos

| Grupo | Tablas | Propósito |
|---|---|---|
| Perfil | `profiles`, `goals`, `interests`, `user_interests` | Identidad de aprendizaje, rutina y personalización. |
| Biblioteca | `decks`, `cards`, `card_media`, `tags`, `card_tags` | Contenido, visibilidad, Kanban y medios. |
| Memoria | `card_schedules`, `review_logs` | Estado SM-2 e historial append-only. |
| Sesiones | `study_sessions`, `session_items`, `daily_stats`, `streaks` | Actividad y agregados diarios. |
| Gramática | `grammar_levels`, `grammar_units`, `grammar_topics`, `lessons`, `exercises` | Currículo editorial A1–C2. |
| Práctica | `exercise_attempts`, `conversations`, `messages` | Producción y comprensión persistentes. |
| Adaptación | `user_mastery`, `error_patterns`, `user_errors`, `recommendations` | Dominio, errores y decisiones explicables. |
| IA | `ai_usage` | Operación, modelo, costo, latencia y resultado sin contenido sensible. |

Todas las entidades editables usan UUID, `timestamptz`, FK explícitas y borrado en cascada o soft delete según su función. Las tablas privadas incluyen `user_id` y RLS.

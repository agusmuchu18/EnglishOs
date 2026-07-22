# Contratos de API

## Cliente Supabase

- El navegador usa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Cada consulta privada debe incluir filtro `user_id` además de depender de RLS.
- Reviews e intentos envían `client_mutation_id`; el servidor aplica unicidad por usuario.
- Los medios privados se guardan bajo `<user-id>/<uuid>.<ext>` y se leen con URL firmada.

## Edge Function `ai-router`

Request:

```json
{ "operation": "explain_grammar", "input": { "topic": "present perfect", "level": "B1" } }
```

Operaciones: `generate_cards`, `correct_output`, `generate_exercise`, `recommend_session`, `explain_grammar`.

Success:

```json
{ "data": {}, "request_id": "uuid", "prompt_version": "english-os-ai-v1" }
```

Error:

```json
{ "error": { "code": "quota_exceeded", "message": "..." }, "request_id": "uuid" }
```

La función autentica al usuario, limita tamaño/cuota/timeout, valida la salida y registra solo metadatos. El cliente debe mostrar una pantalla de revisión antes de guardar contenido generado.

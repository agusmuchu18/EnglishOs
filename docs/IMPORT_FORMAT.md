# Formato de importación 1.0

Todo archivo declara `schema_version`, `deck` y `cards`. `type`, `front` y `back` son obligatorios por tarjeta. Los tipos permitidos son `word`, `phrasal_verb`, `sentence`, `expression`, `grammar_rule` y `custom`; CEFR permite A1–C2 o `null`.

El flujo siempre es:

1. Leer y validar sin escribir.
2. Mostrar filas válidas, errores con ruta y duplicados por `external_id`.
3. Elegir `omit`, `update` o `duplicate`.
4. Confirmar e importar.

Los medios se expresan como referencias `{type,url,alt}`. Archivos locales se suben por separado; nunca se codifican como base64 dentro del JSON. Ver `examples/cards-example.json`.

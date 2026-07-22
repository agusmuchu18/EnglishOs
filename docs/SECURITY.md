# Seguridad

## Controles incluidos

- Grants explícitos y RLS en todas las tablas expuestas.
- Políticas `UPDATE` con `USING` y `WITH CHECK`, acompañadas por `SELECT`.
- `(select auth.uid())` e índices sobre `user_id` para reducir costo de RLS.
- `review_logs` append-only para el rol autenticado.
- Función privilegiada de borrado ubicada en schema `private`, con `search_path` vacío, chequeo de `auth.uid()` y EXECUTE revocado a PUBLIC.
- Buckets con MIME, tamaño y namespace de usuario.
- Solo publishable key en el frontend; secrets y proveedor de IA en Edge Functions.
- JSON validado, contenido escapado, límites de tamaño y telemetría sin campos sensibles.

## Verificación antes de producción

1. Aplicar migraciones en una base vacía.
2. Probar usuario A, usuario B y anónimo para cada grupo de tablas.
3. Ejecutar Security/Performance Advisors de Supabase y resolver hallazgos.
4. Confirmar que `dist` y source maps no contienen secrets.
5. Probar 401, 403, 409, 429, 500 y cuota de Storage.
6. Revisar CSP y headers configurables en el hosting elegido.

No se usa `user_metadata` para autorizar. La autorización depende de `auth.uid()` y propiedad de fila.

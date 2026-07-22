if (process.env.NODE_ENV === 'production' || process.env.CI === 'true') {
  throw new Error('reset-dev está bloqueado en producción y CI.');
}

process.stdout.write('Para restablecer la demo del navegador, abrí Ajustes → Restablecer datos de demostración.\n');
process.stdout.write('Para Supabase local, usá primero `supabase --help` y luego el comando de reset correspondiente a tu versión.\n');

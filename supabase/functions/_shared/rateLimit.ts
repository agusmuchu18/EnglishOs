export async function assertDailyQuota(
  supabaseAdmin: { from: (table: string) => any },
  userId: string,
  limit: number,
) {
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  const { count, error } = await supabaseAdmin
    .from('ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', from.toISOString());
  if (error) throw new Error('No se pudo comprobar la cuota.');
  if ((count ?? 0) >= limit) {
    const errorWithCode = new Error('Alcanzaste el límite diario de IA.');
    (errorWithCode as Error & { code: string }).code = 'quota_exceeded';
    throw errorWithCode;
  }
}

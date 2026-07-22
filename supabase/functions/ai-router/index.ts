import { withSupabase } from 'npm:@supabase/server@^1';
import { assertDailyQuota } from '../_shared/rateLimit.ts';
import { buildPrompt, PROMPT_VERSION } from '../_shared/prompts.ts';
import { validateProviderOutput, validateRequest, type Operation } from '../_shared/schemas.ts';

function mockResponse(operation: Operation, input: Record<string, unknown>) {
  const responses: Record<Operation, Record<string, unknown>> = {
    generate_cards: { cards: [{ type: 'word', front: String(input.topic ?? 'reliable'), back: 'confiable', definition: 'dependable', examples: ['She is a reliable teammate.'], cefr_level: input.level ?? 'B1', tags: ['ai-draft'] }] },
    correct_output: { corrections: [{ fragment: String(input.text ?? ''), suggestion: 'Revisá tiempo verbal y colocación.', severity: 'medium' }], improved_version: String(input.text ?? ''), summary: 'Borrador para revisión humana.' },
    generate_exercise: { prompt: `Escribí una oración con ${String(input.topic ?? 'el tema indicado')}.`, expected_answer: 'Respuesta abierta que respete la estructura.', criteria: ['estructura', 'claridad'], hints: ['Identificá sujeto y verbo.'] },
    recommend_session: { items: [{ type: 'reviews', minutes: 5 }], reason: 'Tenés repasos vencidos; conviene resolverlos primero.' },
    explain_grammar: { explanation: `Explicación breve de ${String(input.topic ?? 'gramática')}.`, examples: ['Example sentence.'], contrast: 'Comparalo con la estructura anterior.' },
  };
  return responses[operation];
}

async function callProvider(operation: Operation, input: Record<string, unknown>) {
  const apiKey = Deno.env.get('AI_PROVIDER_API_KEY');
  const endpoint = Deno.env.get('AI_PROVIDER_URL');
  if (!apiKey || !endpoint) return { output: mockResponse(operation, input), model: 'mock-v1', usage: {} };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: Deno.env.get('AI_MODEL') ?? 'default', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: JSON.stringify(buildPrompt(operation, input)) }] }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Proveedor no disponible (${response.status}).`);
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content ?? payload.output;
    return { output: typeof content === 'string' ? JSON.parse(content) : content, model: payload.model ?? Deno.env.get('AI_MODEL') ?? 'provider', usage: payload.usage ?? {} };
  } finally {
    clearTimeout(timeout);
  }
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, context) => {
    const startedAt = Date.now();
    const requestId = crypto.randomUUID();
    let operation: Operation | null = null;
    let model = 'unknown';
    try {
      const parsed = validateRequest(await request.json());
      operation = parsed.operation;
      const userId = context.userClaims?.sub ?? context.userClaims?.id;
      if (!userId) return Response.json({ error: { code: 'unauthorized', message: 'Sesión inválida.' }, request_id: requestId }, { status: 401 });
      await assertDailyQuota(context.supabaseAdmin, userId, Number(Deno.env.get('AI_DAILY_REQUEST_LIMIT') ?? 30));
      const provider = await callProvider(operation, parsed.input);
      model = provider.model;
      const output = validateProviderOutput(operation, provider.output);
      await context.supabaseAdmin.from('ai_usage').insert({ user_id: userId, request_id: requestId, operation, model, input_tokens: provider.usage.prompt_tokens ?? null, output_tokens: provider.usage.completion_tokens ?? null, latency_ms: Date.now() - startedAt, success: true });
      return Response.json({ data: output, request_id: requestId, prompt_version: PROMPT_VERSION });
    } catch (error) {
      const code = (error as Error & { code?: string }).code ?? (error instanceof DOMException && error.name === 'AbortError' ? 'timeout' : 'invalid_request');
      if (context.userClaims?.sub && operation) await context.supabaseAdmin.from('ai_usage').insert({ user_id: context.userClaims.sub, request_id: requestId, operation, model, latency_ms: Date.now() - startedAt, success: false, error_code: code });
      const status = code === 'quota_exceeded' ? 429 : code === 'timeout' ? 504 : 400;
      return Response.json({ error: { code, message: error instanceof Error ? error.message : 'Error desconocido.' }, request_id: requestId }, { status });
    }
  }),
};

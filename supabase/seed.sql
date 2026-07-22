begin;

insert into public.interests(slug, name_es) values
  ('travel', 'Viajes'), ('technology', 'Tecnología'), ('fitness', 'Fitness'),
  ('football', 'Fútbol'), ('work', 'Trabajo'), ('humor', 'Humor')
on conflict (slug) do update set name_es = excluded.name_es;

insert into public.grammar_levels(code, title, sort_order) values
  ('A1', 'Fundamentos', 1), ('A2', 'Supervivencia', 2), ('B1', 'Independencia', 3),
  ('B2', 'Fluidez', 4), ('C1', 'Precisión', 5), ('C2', 'Dominio', 6)
on conflict (code) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into public.grammar_units(level_id, title, sort_order)
select id, 'Ruta principal', 1 from public.grammar_levels
on conflict (level_id, sort_order) do update set title = excluded.title;

with topic_seed(level_code, slug, title, objective, formula, affirmative, negative_example, question_example, sort_order) as (
  values
    ('A1', 'a1-present-simple', 'Present simple', 'Hablar de rutinas y hechos.', 'subject + base verb / verb-s', 'She works remotely.', 'He does not drive.', 'Do you study every day?', 1),
    ('A2', 'a2-past-simple', 'Past simple', 'Narrar acciones terminadas.', 'subject + past verb', 'We visited Madrid.', 'They did not call.', 'Did you enjoy the trip?', 1),
    ('B1', 'b1-present-perfect', 'Present perfect', 'Conectar experiencia pasada con el presente.', 'have/has + past participle', 'I have visited Peru.', 'She has not tried sushi.', 'Have you ever flown alone?', 1),
    ('B2', 'b2-third-conditional', 'Third conditional', 'Imaginar un pasado alternativo.', 'if + past perfect, would have + participle', 'If I had known, I would have helped.', 'She would not have left if you had called.', 'What would you have done?', 1),
    ('C1', 'c1-negative-inversion', 'Negative inversion', 'Crear énfasis en registro formal.', 'negative adverbial + auxiliary + subject', 'Never have I seen such a view.', 'Rarely do we disagree.', 'Under no circumstances should you enter?', 1)
)
insert into public.grammar_topics(unit_id, slug, title, objective, explanation_es, formula, usage_notes, markers, examples, common_errors, contrasts, sort_order, published_at)
select gu.id, ts.slug, ts.title, ts.objective,
  'Observá el contexto, la intención y la posición de cada elemento antes de elegir la estructura.',
  ts.formula, 'Usá la forma para cumplir su función comunicativa sin traducir palabra por palabra.',
  '[]'::jsonb,
  jsonb_build_object('affirmative', ts.affirmative, 'negative', ts.negative_example, 'question', ts.question_example),
  jsonb_build_array('Mezclar auxiliares o tiempos de estructuras cercanas.'),
  jsonb_build_array('Comparar con el tema anterior del mismo nivel.'),
  ts.sort_order, now()
from topic_seed ts
join public.grammar_levels gl on gl.code = ts.level_code
join public.grammar_units gu on gu.level_id = gl.id and gu.sort_order = 1
on conflict (slug) do update set
  title = excluded.title,
  objective = excluded.objective,
  explanation_es = excluded.explanation_es,
  formula = excluded.formula,
  examples = excluded.examples,
  published_at = excluded.published_at;

commit;

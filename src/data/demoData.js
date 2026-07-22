export const deckSeed = [
  { id: 'deck-travel', name: 'Travel English', description: 'Frases esenciales para moverte con confianza.', color: '#275be8', visibility: 'private', archivedAt: null },
  { id: 'deck-everyday', name: 'Everyday English', description: 'Vocabulario y expresiones de uso diario.', color: '#ff745e', visibility: 'private', archivedAt: null },
];

export const cardSeed = [
  { id: 'c1', deckId: 'deck-travel', type: 'phrasal_verb', front: 'check in', back: 'registrarse', translation: 'registrarse', definition: 'to register at a hotel or airport', example: 'We checked in online.', cefr: 'A2', tags: ['travel', 'airport'], state: 'review', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 4, ease: 2.5, reps: 3, lapses: 0 },
  { id: 'c2', deckId: 'deck-travel', type: 'expression', front: 'Could I have the bill, please?', back: '¿Me trae la cuenta, por favor?', translation: 'pedir la cuenta', definition: 'Polite restaurant request', example: 'Could I have the bill, please?', cefr: 'A1', tags: ['travel', 'restaurant'], state: 'learning', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 0, ease: 2.5, reps: 1, lapses: 0 },
  { id: 'c3', deckId: 'deck-travel', type: 'word', front: 'aisle', back: 'pasillo', translation: 'pasillo', definition: 'a passage between rows of seats', example: 'I prefer an aisle seat.', cefr: 'B1', tags: ['travel', 'airport'], state: 'difficult', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 2, ease: 2.2, reps: 4, lapses: 2 },
  { id: 'c4', deckId: 'deck-travel', type: 'sentence', front: 'Where can I collect my luggage?', back: '¿Dónde puedo recoger mi equipaje?', translation: 'preguntar por equipaje', definition: 'Airport information question', example: 'Excuse me, where can I collect my luggage?', cefr: 'A2', tags: ['travel', 'airport'], state: 'new', dueAt: null, intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 },
  { id: 'c5', deckId: 'deck-travel', type: 'grammar_rule', front: 'If + present, will + verb', back: 'Primer condicional', translation: 'condición posible', definition: 'A real future condition and its consequence', example: 'If the flight is late, I will call you.', cefr: 'A2', tags: ['grammar', 'travel'], state: 'review', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 7, ease: 2.6, reps: 5, lapses: 0 },
  { id: 'c6', deckId: 'deck-travel', type: 'custom', front: 'My hotel address', back: '24 King Street', translation: '', definition: 'Personal reference card', example: 'I am staying at 24 King Street.', cefr: null, tags: ['personal'], state: 'mastered', dueAt: '2027-01-01T10:00:00.000Z', intervalDays: 90, ease: 2.8, reps: 10, lapses: 0 },
  { id: 'c7', deckId: 'deck-everyday', type: 'phrasal_verb', front: 'figure out', back: 'descubrir / resolver', translation: 'resolver', definition: 'to understand or solve something', example: 'We will figure it out.', cefr: 'B1', tags: ['everyday'], state: 'difficult', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 3, ease: 2.1, reps: 6, lapses: 3 },
  { id: 'c8', deckId: 'deck-everyday', type: 'expression', front: 'That makes sense.', back: 'Eso tiene sentido.', translation: 'mostrar comprensión', definition: 'Used to say an explanation is reasonable', example: 'That makes sense now.', cefr: 'A2', tags: ['conversation'], state: 'review', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 6, ease: 2.55, reps: 5, lapses: 0 },
  { id: 'c9', deckId: 'deck-everyday', type: 'word', front: 'reliable', back: 'confiable', translation: 'confiable', definition: 'consistently good or dependable', example: 'She is a reliable colleague.', cefr: 'B1', tags: ['work'], state: 'learning', dueAt: '2024-01-01T10:00:00.000Z', intervalDays: 0, ease: 2.5, reps: 1, lapses: 0 },
  { id: 'c10', deckId: 'deck-everyday', type: 'sentence', front: 'I have been working here since May.', back: 'Trabajo aquí desde mayo.', translation: 'duración hasta el presente', definition: 'Present perfect continuous with since', example: 'I have been working here since May.', cefr: 'B2', tags: ['work', 'grammar'], state: 'new', dueAt: null, intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 },
];

export const skillModules = [
  { id: 'speaking', name: 'Speaking', icon: '◉', description: 'Grabá o dictá y mejorá formulación, gramática y naturalidad.', activities: [
    { id: 'sp-1', title: 'Presentate en 30 segundos', level: 'A1', prompt: 'Decí tu nombre, ciudad y una actividad que disfrutás.' },
    { id: 'sp-2', title: 'Resolvé un problema de viaje', level: 'A2', prompt: 'Explicá en recepción que tu habitación no está lista.' },
    { id: 'sp-3', title: 'Defendé una opinión', level: 'B2', prompt: 'Argumentá a favor o en contra del trabajo remoto.' },
  ] },
  { id: 'writing', name: 'Writing', icon: '✎', description: 'Escribí con autosave y recibí correcciones por fragmento.', activities: [
    { id: 'wr-1', title: 'Mensaje breve', level: 'A1', prompt: 'Escribí un mensaje para cancelar una cita.' },
    { id: 'wr-2', title: 'Historia de viaje', level: 'B1', prompt: 'Contá un viaje memorable usando conectores.' },
    { id: 'wr-3', title: 'Correo profesional', level: 'B2', prompt: 'Pedí una extensión de plazo con un tono profesional.' },
  ] },
  { id: 'listening', name: 'Listening', icon: '♪', description: 'Escuchá, ajustá velocidad y comprobá comprensión.', activities: [
    { id: 'li-1', title: 'Anuncio de estación', level: 'A2', prompt: 'Identificá destino, horario y plataforma.' },
    { id: 'li-2', title: 'Conversación de trabajo', level: 'B1', prompt: 'Ordená las decisiones de una reunión breve.' },
    { id: 'li-3', title: 'Entrevista de tecnología', level: 'C1', prompt: 'Resumí la postura y dos argumentos del invitado.' },
  ] },
  { id: 'reading', name: 'Reading', icon: '▤', description: 'Leé por nivel, guardá vocabulario y resumí ideas.', activities: [
    { id: 're-1', title: 'Guía de una ciudad', level: 'A2', prompt: 'Encontrá tres recomendaciones prácticas.' },
    { id: 're-2', title: 'Artículo de bienestar', level: 'B1', prompt: 'Elegí la idea principal y dos detalles.' },
    { id: 're-3', title: 'Ensayo argumentativo', level: 'C1', prompt: 'Identificá tesis, concesión y conclusión.' },
  ] },
  { id: 'conversation', name: 'Conversación', icon: '↔', description: 'Practicá escenarios con corrección inmediata o al final.', activities: [
    { id: 'co-1', title: 'Café del barrio', level: 'A1', prompt: 'Pedí una bebida y preguntá el precio.' },
    { id: 'co-2', title: 'Check-in de hotel', level: 'A2', prompt: 'Confirmá tu reserva y pedí información.' },
    { id: 'co-3', title: 'Entrevista laboral', level: 'B2', prompt: 'Explicá un logro y respondé una repregunta.' },
  ] },
  { id: 'translation', name: 'Traducción', icon: 'A⇄', description: 'Compará alternativas ES↔EN y entendé cada decisión.', activities: [
    { id: 'tr-1', title: 'Rutina cotidiana', level: 'A1', prompt: 'Traducí: Normalmente desayuno antes de las ocho.' },
    { id: 'tr-2', title: 'Experiencia', level: 'B1', prompt: 'Traducí: Nunca había visto una ciudad tan silenciosa.' },
    { id: 'tr-3', title: 'Matiz profesional', level: 'C1', prompt: 'Traducí: Conviene reconsiderar el alcance antes de comprometernos.' },
  ] },
];

export const initialErrors = [
  { id: 'e1', category: 'tense', skill: 'writing', original: 'I am here since Monday.', correction: 'I have been here since Monday.', explanation: 'Usá present perfect con “since” para una situación que continúa.', occurrences: 2, status: 'open', severity: 'medium' },
  { id: 'e2', category: 'preposition', skill: 'speaking', original: 'I am interested on technology.', correction: 'I am interested in technology.', explanation: 'La colocación fija es “interested in”.', occurrences: 3, status: 'open', severity: 'low' },
  { id: 'e3', category: 'word-order', skill: 'translation', original: 'I only yesterday understood it.', correction: 'I only understood it yesterday.', explanation: 'El adverbio de tiempo suele ir al final en esta oración neutra.', occurrences: 1, status: 'resolved', severity: 'low' },
];

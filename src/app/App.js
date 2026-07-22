import { appStore } from '../stores/appStore.js';
import { appMode } from '../api/supabaseClient.js';
import { currentRoute, navigate } from '../router/router.js';
import { universalStateFromQuery } from '../components/html.js';
import { renderHome } from '../features/home/renderHome.js';
import { renderLearn, topicDialog } from '../features/grammar/renderLearn.js';
import { activityDialog, renderPractice, skillDialog } from '../features/practice/renderPractice.js';
import { cardDialog, importDialog, renderLibrary } from '../features/library/renderLibrary.js';
import { renderProgress } from '../features/progress/renderProgress.js';
import { getStudyQueue, renderStudy } from '../features/study/renderStudy.js';
import { getTopic } from '../data/grammarCatalog.js';
import { skillModules } from '../data/demoData.js';
import { exportDeck, resolveDuplicates, validateImport } from '../features/import/importer.js';
import { createId } from '../utils/id.js';
import { sm2v1 } from '../scheduler/sm2v1.js';
import { currentSession, requestPasswordReset, signIn, signOut, signUp } from '../features/auth/authService.js';
import { renderAuth } from '../features/auth/renderAuth.js';
import { renderOnboarding } from '../features/onboarding/renderOnboarding.js';
import { mediaObjectURL, saveLocalMedia } from '../features/media/mediaService.js';
import { putRecord } from '../db/indexedDb.js';
import { loadCloudState, saveCloudState } from '../sync/cloudState.js';
import { readFileAsText } from '../utils/fileReader.js';

const NAV = [
  ['home', '⌂', 'Inicio'],
  ['learn', '◇', 'Aprender'],
  ['practice', '◎', 'Practicar'],
  ['library', '▦', 'Biblioteca'],
  ['progress', '↗', 'Progreso'],
];

function routeContent(route, state, studySession) {
  const forcedState = universalStateFromQuery(route.query);
  if (forcedState) return forcedState;
  const pages = {
    home: () => renderHome(state),
    learn: () => renderLearn(state, route.query),
    practice: () => renderPractice(state),
    library: () => renderLibrary(state, route.query),
    progress: () => renderProgress(state),
    study: () => renderStudy(state, studySession),
    auth: () => renderAuth(route.query, appMode === 'local'),
    onboarding: () => renderOnboarding(state),
  };
  return (pages[route.path] ?? pages.home)();
}

function shellTemplate(route, state, studySession, online) {
  return `<div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#/home" aria-label="English OS, Inicio"><span class="brand-mark" aria-hidden="true">E</span><span>English OS</span></a>
      <div class="topbar-actions">
        <span class="sync-indicator" data-state="${online ? 'synced' : 'offline'}">${online ? (appMode === 'supabase' ? 'Sincronizado' : 'Guardado local') : 'Sin conexión'}</span>
        <button class="icon-button" type="button" data-action="toggle-theme" aria-label="Cambiar tema">◐</button>
        <button class="avatar-button" type="button" data-action="open-settings" aria-label="Abrir ajustes">${state.profile.name.slice(0, 2).toUpperCase()}</button>
      </div>
    </header>
    ${!online ? '<div class="panel" style="margin:.75rem max(1rem,env(safe-area-inset-left));border-color:var(--warning)" role="status"><strong>Sin conexión.</strong> Podés seguir estudiando; sincronizaremos al volver.</div>' : ''}
    ${routeContent(route, state, studySession)}
    <nav class="bottom-nav" aria-label="Navegación principal">
      ${NAV.map(([path, symbol, label]) => `<a class="nav-link" href="#/${path}" ${route.path === path ? 'aria-current="page"' : ''}><span class="nav-icon" aria-hidden="true">${symbol}</span><span>${label}</span></a>`).join('')}
    </nav>
    <div class="toast-region" aria-live="polite" aria-atomic="true"></div>
    <aside class="settings-drawer" id="settings-drawer" aria-label="Ajustes" data-open="false">
      <div class="spread"><div><span class="eyebrow">Perfil</span><h2>${state.profile.name}</h2></div><button class="icon-button" type="button" data-action="close-settings" aria-label="Cerrar ajustes">×</button></div>
      <div class="stack">
        <p class="muted">Nivel estimado ${state.profile.level} · ${state.profile.timezone}</p>
        <div class="field"><label for="daily-minutes">Objetivo diario</label><select class="select" id="daily-minutes" data-setting="dailyMinutes"><option value="10" ${state.profile.dailyMinutes === 10 ? 'selected' : ''}>10 minutos</option><option value="20" ${state.profile.dailyMinutes === 20 ? 'selected' : ''}>20 minutos</option><option value="30" ${state.profile.dailyMinutes === 30 ? 'selected' : ''}>30 minutos</option></select></div>
        <div class="field"><span class="field-label">Tema visual</span><div class="cluster"><button class="button button-secondary button-small" data-action="set-theme" data-theme="light">Claro</button><button class="button button-secondary button-small" data-action="set-theme" data-theme="dark">Oscuro</button><button class="button button-secondary button-small" data-action="set-theme" data-theme="system">Sistema</button></div></div>
        <div class="panel"><strong>Modo de datos</strong><p class="muted">${appMode === 'supabase' ? 'Conectado a Supabase con sesión segura.' : 'Demostración local. Añadí las variables de .env para activar Supabase.'}</p></div>
        <a class="button button-secondary" href="#/onboarding">Editar objetivo y diagnóstico</a>
        <a class="button button-secondary" href="#/auth?mode=${appMode === 'local' ? 'signup' : 'signin'}">${appMode === 'local' ? 'Probar alta de usuario' : 'Gestionar sesión'}</a>
        <button class="button button-secondary" type="button" data-action="export-backup">Exportar copia de seguridad</button>
        ${appMode === 'supabase' ? '<button class="button button-secondary" type="button" data-action="sign-out">Cerrar sesión</button>' : ''}
        <button class="button button-danger" type="button" data-action="reset-demo">Restablecer datos de demostración</button>
      </div>
    </aside>
  </div>`;
}

function showDialog(markup) {
  document.querySelector('[data-transient-dialog]')?.remove();
  const host = document.createElement('div');
  host.dataset.transientDialog = 'true';
  host.innerHTML = markup;
  document.body.append(host);
  const dialog = host.querySelector('dialog');
  dialog.addEventListener('close', () => host.remove(), { once: true });
  dialog.showModal();
}

function download(filename, data, type = 'application/json') {
  const blob = new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export class App {
  constructor(root) {
    this.root = root;
    this.studySession = null;
    this.importPreview = null;
    this.online = navigator.onLine;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.sessionResolved = appMode === 'local';
    this.session = null;
    this.cloudStateReady = false;
    this.cloudSaveTimer = null;
  }

  async start() {
    window.addEventListener('hashchange', () => this.render());
    window.addEventListener('online', () => {
      this.online = true;
      this.render();
      this.flushCloudState().then(() => this.toast('Conexión recuperada. Tus cambios se sincronizaron.')).catch((error) => this.toast(error.message));
    });
    window.addEventListener('offline', () => { this.online = false; this.render(); });
    appStore.addEventListener('change', () => {
      this.render();
      this.queueCloudSave();
    });
    document.addEventListener('click', (event) => this.onClick(event));
    document.addEventListener('submit', (event) => this.onSubmit(event));
    document.addEventListener('change', (event) => this.onChange(event));
    this.applyTheme(appStore.state.settings.theme);
    if (!window.location.hash) navigate('home');
    this.render();
    if (appMode === 'supabase') {
      const { data, error } = await currentSession();
      this.session = error ? null : data.session;
      this.sessionResolved = true;
      if (this.session) await this.hydrateCloudState();
      this.render();
    }
  }

  async hydrateCloudState() {
    this.cloudStateReady = false;
    const cloudState = await loadCloudState();
    if (cloudState) appStore.replace(cloudState);
    else await saveCloudState(appStore.snapshot);
    this.cloudStateReady = true;
  }

  queueCloudSave() {
    if (appMode !== 'supabase' || !this.session || !this.cloudStateReady || !this.online) return;
    clearTimeout(this.cloudSaveTimer);
    this.cloudSaveTimer = setTimeout(() => {
      this.flushCloudState().catch((error) => this.toast(error.message));
    }, 500);
  }

  async flushCloudState() {
    if (appMode !== 'supabase' || !this.session || !this.cloudStateReady || !this.online) return null;
    return saveCloudState(appStore.snapshot);
  }

  render() {
    const route = currentRoute();
    if (!this.sessionResolved) {
      this.root.innerHTML = '<main class="boot-screen" aria-busy="true"><div class="brand-mark" aria-hidden="true">E</div><p>Resolviendo sesión segura…</p></main>';
      return;
    }
    const isPublic = ['auth'].includes(route.path);
    if (appMode === 'supabase' && !this.session && !isPublic) {
      navigate('auth');
      return;
    }
    if (route.path === 'study' && !this.studySession) {
      this.studySession = { queue: getStudyQueue(appStore.state), index: 0, revealed: false, history: [], startedAt: Date.now() };
    }
    if (route.path !== 'study') this.studySession = null;
    this.root.innerHTML = shellTemplate(route, appStore.snapshot, this.studySession, this.online);
    document.title = `${NAV.find((item) => item[0] === route.path)?.[2] ?? 'English OS'} · English OS`;
  }

  toast(message) {
    const region = document.querySelector('.toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    region.append(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  applyTheme(theme) {
    document.documentElement.dataset.theme = theme === 'system' ? '' : theme;
  }

  async onClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action } = target.dataset;
    if (action === 'close-dialog') target.closest('dialog')?.close();
    if (action === 'retry-route') this.render();
    if (action === 'open-topic') {
      const topic = getTopic(target.dataset.id);
      showDialog(topicDialog(topic, appStore.state.completedTopics.includes(topic.id)));
    }
    if (action === 'complete-topic') {
      const id = target.dataset.id;
      appStore.update((state) => {
        state.completedTopics = state.completedTopics.includes(id) ? state.completedTopics.filter((item) => item !== id) : [...state.completedTopics, id];
      });
      target.closest('dialog')?.close();
      this.toast('Progreso de gramática actualizado.');
    }
    if (action === 'open-skill') {
      const skill = skillModules.find((item) => item.id === target.dataset.id);
      showDialog(skillDialog(skill));
    }
    if (action === 'start-activity') {
      const skill = skillModules.find((item) => item.id === target.dataset.skill);
      const activity = skill.activities.find((item) => item.id === target.dataset.id);
      target.closest('dialog')?.close();
      showDialog(activityDialog(skill, activity));
    }
    if (action === 'start-mixed') {
      const skill = skillModules.find((item) => item.id === appStore.state.goals.activeSkill) ?? skillModules[0];
      showDialog(activityDialog(skill, skill.activities[0]));
    }
    if (action === 'toggle-recording') await this.toggleRecording(target);
    if (action === 'open-card-form') showDialog(cardDialog(appStore.snapshot));
    if (action === 'edit-card') {
      const card = appStore.state.cards.find((item) => item.id === target.dataset.id);
      showDialog(cardDialog(appStore.snapshot, card));
      this.hydrateMediaPreview(card).catch(() => {});
    }
    if (action === 'open-import') showDialog(importDialog());
    if (action === 'export-deck') {
      const deck = appStore.state.decks.find((item) => item.id === target.dataset.id);
      download(`${deck.name.toLowerCase().replaceAll(' ', '-')}.json`, exportDeck(deck, appStore.state.cards));
      this.toast('Mazo exportado con schema_version 1.0.');
    }
    if (action === 'confirm-import') this.confirmImport(target.closest('dialog'));
    if (action === 'reveal-card') { this.studySession.revealed = true; this.render(); }
    if (action === 'rate-card') this.rateCard(target.dataset.rating);
    if (action === 'undo-review') this.undoReview();
    if (action === 'open-settings') document.querySelector('#settings-drawer')?.setAttribute('data-open', 'true');
    if (action === 'close-settings') document.querySelector('#settings-drawer')?.setAttribute('data-open', 'false');
    if (action === 'toggle-theme') {
      const current = appStore.state.settings.theme;
      const next = current === 'dark' ? 'light' : 'dark';
      appStore.update((state) => { state.settings.theme = next; });
      this.applyTheme(next);
    }
    if (action === 'set-theme') {
      appStore.update((state) => { state.settings.theme = target.dataset.theme; });
      this.applyTheme(target.dataset.theme);
    }
    if (action === 'export-backup') download(`english-os-backup-${new Date().toISOString().slice(0, 10)}.json`, appStore.snapshot);
    if (action === 'password-reset') {
      const email = window.prompt('Ingresá el email de tu cuenta:');
      if (email) {
        try { await requestPasswordReset(email); this.toast('Te enviamos el enlace de recuperación.'); }
        catch (error) { this.toast(error.message); }
      }
    }
    if (action === 'sign-out') {
      try { await this.flushCloudState(); await signOut(); this.session = null; this.cloudStateReady = false; navigate('auth'); }
      catch (error) { this.toast(error.message); }
    }
    if (action === 'reset-demo' && window.confirm('¿Restablecer todos los datos locales de demostración?')) { appStore.reset(); this.toast('Datos de demostración restablecidos.'); }
  }

  async toggleRecording(button) {
    const status = document.querySelector('#recording-status');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      status.textContent = 'La grabación no está disponible aquí. Usá la entrada escrita.';
      return;
    }
    if (this.mediaRecorder?.state === 'recording') {
      this.mediaRecorder.stop();
      button.textContent = '◉ Grabar otra vez';
      status.textContent = 'Grabación lista. Tu texto seguirá siendo la respuesta evaluable.';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream);
      this.mediaRecorder.addEventListener('dataavailable', (e) => this.recordedChunks.push(e.data));
      this.mediaRecorder.addEventListener('stop', () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(this.recordedChunks, { type: this.mediaRecorder.mimeType || 'audio/webm' });
        const previous = document.querySelector('#recording-playback');
        previous?.remove();
        const audio = document.createElement('audio');
        audio.id = 'recording-playback';
        audio.controls = true;
        audio.src = URL.createObjectURL(blob);
        status.after(audio);
      });
      this.mediaRecorder.start();
      button.textContent = '■ Detener grabación';
      status.textContent = 'Grabando…';
    } catch {
      status.textContent = 'No se concedió permiso de micrófono. Podés responder por escrito.';
    }
  }

  async onSubmit(event) {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    if (form.dataset.form === 'auth') {
      try {
        if (appMode === 'local') {
          appStore.update((state) => { if (data.name) state.profile.name = data.name.trim(); state.profile.onboardingComplete = false; });
          navigate(form.dataset.mode === 'signup' ? 'onboarding' : 'home');
        } else {
          const result = form.dataset.mode === 'signup' ? await signUp(data.email, data.password, { name: data.name }) : await signIn(data.email, data.password);
          if (result.error) throw result.error;
          this.session = result.data.session;
          if (form.dataset.mode === 'signup' && !this.session) {
            navigate('auth');
            this.toast('Revisá tu email para confirmar la cuenta antes de entrar.');
            return;
          }
          await this.hydrateCloudState();
          navigate(form.dataset.mode === 'signup' ? 'onboarding' : 'home');
        }
      } catch (error) {
        this.toast(error.message || 'No pudimos completar el acceso.');
      }
    }
    if (form.dataset.form === 'onboarding') {
      const interests = formData.getAll('interests');
      appStore.update((state) => {
        state.goals.objective = data.objective;
        state.goals.activeSkill = data.activeSkill;
        state.interests = interests;
        state.profile.level = data.level;
        state.profile.dailyMinutes = Number(data.dailyMinutes);
        state.profile.onboardingComplete = true;
      });
      navigate('home');
      this.toast('Perfil inicial guardado.');
    }
    if (form.dataset.form === 'library-filter') {
      const query = new URLSearchParams({ q: data.q ?? '', type: data.type ?? 'all' });
      navigate('library', query.toString());
    }
    if (form.dataset.form === 'card') {
      const input = { deckId: data.deckId, type: data.type, front: data.front.trim(), back: data.back.trim(), definition: data.definition.trim(), example: data.example.trim(), cefr: data.cefr || null, state: data.state, tags: data.tags.split(',').map((item) => item.trim()).filter(Boolean) };
      let cardId = form.dataset.id;
      if (cardId) appStore.updateCard(cardId, input);
      else cardId = appStore.addCard(input).id;
      const mediaFile = form.querySelector('[name="media"]').files[0];
      const wasEdit = Boolean(form.dataset.id);
      form.closest('dialog')?.close();
      if (mediaFile) {
        try {
          const media = await saveLocalMedia(mediaFile, { cardId, altText: `${input.front}: ${mediaFile.name}` });
          const existing = appStore.state.cards.find((card) => card.id === cardId)?.media ?? [];
          appStore.updateCard(cardId, { media: [...existing, media] });
        } catch (error) {
          this.toast(error.message);
        }
      }
      this.toast(wasEdit ? 'Tarjeta actualizada.' : 'Tarjeta creada.');
    }
    if (form.dataset.form === 'activity') {
      let audioId = null;
      if (this.recordedChunks.length) {
        audioId = createId('attempt-audio');
        const recordedBlob = new Blob(this.recordedChunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });
        await putRecord('media_metadata', { id: audioId, mediaType: 'audio', mimeType: recordedBlob.type, bytes: await recordedBlob.arrayBuffer(), createdAt: new Date().toISOString() });
        this.recordedChunks = [];
      }
      appStore.addAttempt({ skill: form.dataset.skill, activityId: form.dataset.activity, response: data.response.trim(), audioId, score: Number(data.confidence), feedback: 'Respuesta guardada. Revisá tiempo verbal, precisión léxica y claridad antes de la próxima versión.', hintsUsed: 0, duration: 60, difficulty: 'medium' });
      form.closest('dialog')?.close();
      this.toast('Intento guardado y perfil de dominio actualizado.');
    }
    if (form.dataset.form === 'import') this.previewImport(form, data.strategy);
  }

  onChange(event) {
    if (event.target.dataset.setting === 'dailyMinutes') {
      appStore.update((state) => { state.profile.dailyMinutes = Number(event.target.value); state.goals.dailyMinutes = Number(event.target.value); });
      this.toast('Objetivo diario actualizado.');
    }
  }

  async previewImport(form, strategy) {
    const report = form.querySelector('#import-report');
    const file = form.querySelector('[name="file"]').files[0];
    if (!file) return;
    if (file.size > 5_000_000) { report.innerHTML = '<p role="alert" class="muted">El archivo supera el límite local de 5 MB.</p>'; return; }
    try {
      const payload = JSON.parse(await readFileAsText(file));
      const result = validateImport(payload, appStore.state.cards);
      this.importPreview = { result, strategy };
      if (!result.valid) {
        report.innerHTML = `<section class="state-card"><h3>Encontramos ${result.errors.length} errores</h3><ul>${result.errors.slice(0, 8).map((error) => `<li><code>${error.path}</code>: ${error.message}. ${error.suggestion}</li>`).join('')}</ul></section>`;
        return;
      }
      report.innerHTML = `<section class="state-card stack"><span class="status-pill" data-tone="success">JSON válido</span><h3>${result.rows.length} tarjetas listas</h3><p>${result.duplicates.length} duplicados detectados por external_id.</p><button class="button button-primary" type="button" data-action="confirm-import">Confirmar importación</button></section>`;
    } catch (error) {
      report.innerHTML = `<section class="state-card" role="alert"><h3>JSON ilegible</h3><p>${error.message}</p></section>`;
    }
  }

  confirmImport(dialog) {
    if (!this.importPreview?.result.valid) return;
    const cards = resolveDuplicates(this.importPreview.result, appStore.state.cards, this.importPreview.strategy);
    let deckId = appStore.state.decks.find((deck) => deck.name === this.importPreview.result.deck.name)?.id;
    if (!deckId) deckId = appStore.addDeck({ name: this.importPreview.result.deck.name, description: this.importPreview.result.deck.description ?? '' }).id;
    appStore.update((state) => state.cards.push(...cards.map((card) => ({ ...card, deckId }))));
    dialog?.close();
    this.importPreview = null;
    this.toast(`${cards.length} tarjetas importadas sin corrupción parcial.`);
  }

  async hydrateMediaPreview(card) {
    const container = document.querySelector('#media-preview');
    if (!container || !card?.media?.length) return;
    for (const media of card.media) {
      const url = await mediaObjectURL(media.id);
      if (!url) continue;
      const element = document.createElement(media.mediaType === 'image' ? 'img' : media.mediaType);
      element.src = url;
      element.alt = media.altText || media.name;
      if (media.mediaType !== 'image') element.controls = true;
      element.style.maxHeight = '180px';
      element.style.borderRadius = 'var(--radius-sm)';
      container.append(element);
    }
  }

  rateCard(rating) {
    const card = this.studySession.queue[this.studySession.index];
    const reviewedAt = new Date();
    const before = { ...card };
    const after = sm2v1.review(card, rating, reviewedAt);
    const review = { id: createId('review'), cardId: card.id, rating, before, after, reviewedAt: reviewedAt.toISOString(), schedulerVersion: 'sm2-v1', clientMutationId: createId('client') };
    appStore.addReview(review);
    this.studySession.history.push(review);
    this.studySession.index += 1;
    this.studySession.revealed = false;
    this.render();
  }

  undoReview() {
    const review = this.studySession.history.pop();
    if (!review) return;
    appStore.update((state) => {
      const cardIndex = state.cards.findIndex((card) => card.id === review.cardId);
      if (cardIndex >= 0) state.cards[cardIndex] = review.before;
      const log = state.reviews.find((item) => item.id === review.id);
      if (log) log.undoneAt = new Date().toISOString();
    });
    this.studySession.index = Math.max(0, this.studySession.index - 1);
    this.studySession.revealed = true;
    this.toast('Última evaluación revertida; el historial conserva la auditoría.');
    this.render();
  }
}


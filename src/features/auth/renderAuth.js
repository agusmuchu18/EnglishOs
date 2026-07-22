import { escapeHTML, pageHeader } from '../../components/html.js';

export function renderAuth(query, localMode = false) {
  const mode = query.get('mode') === 'signup' ? 'signup' : 'signin';
  const signup = mode === 'signup';
  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Tu cuenta', title: signup ? 'Empezá con un perfil que pueda viajar con vos.' : 'Volvé a tu sistema de inglés.', description: localMode ? 'Estás en modo local: el formulario abre un perfil de demostración sin enviar datos.' : 'Tu sesión sincroniza mazos, progreso y reviews entre dispositivos.' })}
    <section class="panel stack" style="max-width:560px">
      <div class="tabs" role="tablist" aria-label="Acceso"><a class="tab" role="tab" aria-selected="${!signup}" href="#/auth?mode=signin">Iniciar sesión</a><a class="tab" role="tab" aria-selected="${signup}" href="#/auth?mode=signup">Crear cuenta</a></div>
      <form class="stack" data-form="auth" data-mode="${mode}">
        ${signup ? '<div class="field"><label for="auth-name">Nombre visible</label><input class="input" id="auth-name" name="name" autocomplete="name" required /></div>' : ''}
        <div class="field"><label for="auth-email">Email</label><input class="input" id="auth-email" name="email" type="email" autocomplete="email" value="${localMode ? 'demo@english-os.local' : ''}" required /></div>
        <div class="field"><label for="auth-password">Contraseña</label><input class="input" id="auth-password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="8" value="${localMode ? 'demolocal' : ''}" required /></div>
        <button class="button button-primary" type="submit">${signup ? 'Crear cuenta y configurar' : 'Entrar'}</button>
      </form>
      ${!signup && !localMode ? '<button class="button button-secondary" type="button" data-action="password-reset">Recuperar contraseña</button>' : ''}
      ${localMode ? `<p class="muted">Modo local activo. Podés usar los datos precargados o crear un perfil de prueba. Email mostrado: ${escapeHTML('demo@english-os.local')}.</p>` : ''}
    </section>
  </main>`;
}

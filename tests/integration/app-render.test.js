import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.js';

describe('shell de la aplicación', () => {
  it('renderiza las cinco secciones principales y estados accesibles', () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.location.hash = '#/home';
    const app = new App(document.querySelector('#app'));
    app.start();
    expect(document.querySelectorAll('.bottom-nav .nav-link')).toHaveLength(5);
    expect(document.querySelector('main')).not.toBeNull();
    expect(document.querySelector('[aria-current="page"]')?.textContent).toContain('Inicio');
  });
});

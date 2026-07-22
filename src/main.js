import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import { App } from './app/App.js';

const app = new App(document.querySelector('#app'));
app.start();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => console.warn('Service Worker no disponible:', error));
  });
}

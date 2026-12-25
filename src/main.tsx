import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './phone.css';
import './shell.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// RV-18: juego sin conexión. Solo en producción y nunca dentro de un marco ajeno.
if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self && document.querySelector('link[rel="manifest"]')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => { /* se juega igual, con conexión */ }); });
}

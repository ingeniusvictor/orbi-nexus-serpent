/// <reference types="vite/client" />
interface Window {
  /** Botón Atrás de la app Android: devuelve false cuando ya no queda nada que cerrar. */
  __orbiBack?: () => boolean;
  __orbiHomeBack?: () => boolean;
}

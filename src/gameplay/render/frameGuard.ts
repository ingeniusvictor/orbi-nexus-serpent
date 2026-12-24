/** RV-13 — protección del bucle de dibujo.
 * Si algo falla entre ctx.save() y ctx.restore(), el lienzo conserva la matriz y el
 * recorte de ese fotograma: la imagen se pierde para siempre mientras el audio sigue.
 * Aquí el contexto vuelve a un estado limpio y el error se registra sin inundar la consola.
 */
type ResettableContext = {
  reset?: () => void;
  setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
};

export function recoverCanvasContext(
  canvas: { width: number },
  ctx: ResettableContext
): 'reset' | 'resize' {
  if (typeof ctx.reset === 'function') {
    ctx.reset();
    return 'reset';
  }
  // Reasignar el ancho vacía también la pila de save() y el clip en navegadores antiguos.
  canvas.width = canvas.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return 'resize';
}

export type FrameErrorReporter = (stage: string, error: unknown, context?: unknown) => boolean;

/** Registra cada error distinto como máximo una vez por ventana de tiempo. */
export function createFrameErrorReporter(
  log: (...args: unknown[]) => void,
  now: () => number,
  windowMs = 5000
): FrameErrorReporter {
  const last = new Map<string, number>();
  return (stage, error, context) => {
    const key = stage + '|' + (error instanceof Error ? error.message : String(error));
    const t = now();
    const previous = last.get(key);
    if (previous !== undefined && t - previous < windowMs) return false;
    if (last.size > 40) last.clear();
    last.set(key, t);
    log('[ORBI FRAME GUARD]', stage, error, context ?? '');
    return true;
  };
}

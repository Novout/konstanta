import { beforeEach, describe, expect, it, vi } from 'vitest';

// O autosave guarda o estado no módulo: cada teste usa uma cópia nova.
// Autosave keeps its state at module level: each test uses a fresh copy.
const importAutosave = async () => {
  vi.resetModules();
  return import('./autosave');
};

const setVisibility = (state: DocumentVisibilityState) =>
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state
  });

describe('serialize/autosave', () => {
  beforeEach(() => {
    setVisibility('visible');
  });

  it('salva quando o intervalo passa', async () => {
    const { AUTOSAVE_INTERVAL, startAutosave, tickAutosave } =
      await importAutosave();
    const save = vi.fn();

    startAutosave(save, 0);
    tickAutosave(AUTOSAVE_INTERVAL - 1);
    expect(save).not.toHaveBeenCalled();

    tickAutosave(AUTOSAVE_INTERVAL);
    expect(save).toHaveBeenCalledOnce();
  });

  it('reinicia a contagem depois de cada save', async () => {
    const { AUTOSAVE_INTERVAL, startAutosave, tickAutosave } =
      await importAutosave();
    const save = vi.fn();

    startAutosave(save, 0);
    tickAutosave(AUTOSAVE_INTERVAL);
    tickAutosave(AUTOSAVE_INTERVAL + 1000);
    expect(save).toHaveBeenCalledOnce();

    tickAutosave(AUTOSAVE_INTERVAL * 2);
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('salva ao fechar a página', async () => {
    const { startAutosave } = await importAutosave();
    const save = vi.fn();

    startAutosave(save);
    window.dispatchEvent(new Event('pagehide'));

    expect(save).toHaveBeenCalledOnce();
  });

  it('salva quando a página é escondida, mas não quando volta', async () => {
    const { startAutosave } = await importAutosave();
    const save = vi.fn();
    startAutosave(save);

    setVisibility('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(save).not.toHaveBeenCalled();

    setVisibility('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(save).toHaveBeenCalledOnce();
  });

  it('o mapa novo substitui o anterior (troca de área)', async () => {
    const { startAutosave, flushAutosave } = await importAutosave();
    const oldMap = vi.fn();
    const newMap = vi.fn();

    startAutosave(oldMap);
    startAutosave(newMap);
    flushAutosave();

    expect(oldMap).not.toHaveBeenCalled();
    expect(newMap).toHaveBeenCalledOnce();
  });

  it('não salva depois de parar', async () => {
    const { AUTOSAVE_INTERVAL, startAutosave, stopAutosave, tickAutosave } =
      await importAutosave();
    const save = vi.fn();

    startAutosave(save, 0);
    stopAutosave();
    tickAutosave(AUTOSAVE_INTERVAL * 5);
    window.dispatchEvent(new Event('pagehide'));

    expect(save).not.toHaveBeenCalled();
  });
});

import { beforeEach, describe, expect, it } from 'vitest';
import { useLoader } from './loader';

const byId = (id: string) => document.getElementById(id);

describe('pages/loader', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('cria a tela de carregamento na primeira atualização', () => {
    const [load] = useLoader();

    load({ progress: 10 });

    expect(byId('__LOADER_TITLE')?.textContent).toBe('Carregando...');
    expect(byId('__LOADER_TEXT')?.textContent).toBe('10%');
    expect(byId('__LOADER_BAR_CONTENT')?.style.width).toBe('10%');
    expect(byId('__LOADER_FOG')).not.toBeNull();
  });

  it('atualiza o texto e a barra sem duplicar a tela', () => {
    const [load] = useLoader();

    load({ progress: 10 });
    load({ progress: 75 });

    expect(document.querySelectorAll('#__LOADER')).toHaveLength(1);
    expect(byId('__LOADER_TEXT')?.textContent).toBe('75%');
    expect(byId('__LOADER_BAR_CONTENT')?.style.width).toBe('75%');
  });

  it('remove a tela ao terminar', () => {
    const [load, complete] = useLoader();

    load({ progress: 100 });
    complete();

    expect(byId('__LOADER')).toBeNull();
    expect(byId('__LOADER_FOG')).toBeNull();
  });
});

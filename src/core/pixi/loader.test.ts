import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  load: vi.fn(),
  progress: vi.fn(),
  complete: vi.fn()
}));

vi.mock('@/pixi/alias', () => ({ Assets: { load: mocks.load } }));
vi.mock('-/pages/loader', () => ({
  useLoader: () => [mocks.progress, mocks.complete]
}));

// O loader guarda as texturas em cache no módulo: cada teste usa uma cópia nova.
// The loader caches textures at module level: each test uses a fresh copy.
const importLoader = async () => {
  vi.resetModules();
  return import('./loader');
};

describe('pixi/loader', () => {
  beforeEach(() => {
    mocks.load.mockReset();
    mocks.progress.mockReset();
    mocks.complete.mockReset();
    mocks.load.mockImplementation(async (assets, onProgress) => {
      onProgress(0.5);
      onProgress(1);
      return Object.fromEntries(
        assets.map(({ alias }) => [alias, { label: `texture:${alias}` }])
      );
    });
  });

  it('carrega as texturas com o caminho base e os aliases', async () => {
    const { LoaderCache } = await importLoader();

    await LoaderCache(
      [
        ['tree', 'map/forest/tree.png'],
        ['altar', 'map/generics/altar.png']
      ],
      vi.fn()
    );

    expect(mocks.load).toHaveBeenCalledWith(
      [
        { alias: 'tree', src: 'assets/map/forest/tree.png' },
        { alias: 'altar', src: 'assets/map/generics/altar.png' }
      ],
      expect.any(Function)
    );
  });

  it('entrega ao setup os recursos no formato resources[nome].texture', async () => {
    const { LoaderCache } = await importLoader();
    const setup = vi.fn();

    await LoaderCache([['tree', 'tree.png']], setup, 'cdn');

    expect(setup).toHaveBeenCalledWith({
      tree: { texture: { label: 'texture:tree' }, url: 'cdn/tree.png' }
    });
  });

  it('mostra o progresso em porcentagem e fecha a tela de carregamento', async () => {
    const { LoaderCache } = await importLoader();

    await LoaderCache([['tree', 'tree.png']], vi.fn());

    expect(mocks.progress.mock.calls).toEqual([
      [{ progress: 0 }],
      [{ progress: 50 }],
      [{ progress: 100 }]
    ]);
    expect(mocks.complete).toHaveBeenCalledOnce();
  });

  it('LoaderShared reaproveita o cache na troca de mapa', async () => {
    const { LoaderCache, LoaderShared, getResources } = await importLoader();
    await LoaderCache([['tree', 'tree.png']], vi.fn());
    const setup = vi.fn();

    LoaderShared(setup);

    expect(setup).toHaveBeenCalledWith(getResources());
    expect(mocks.load).toHaveBeenCalledOnce();
  });

  it('LoaderShared lança erro antes do primeiro carregamento', async () => {
    const { LoaderShared } = await importLoader();

    expect(() => LoaderShared(vi.fn())).toThrow(
      'textures were not loaded yet!'
    );
  });
});

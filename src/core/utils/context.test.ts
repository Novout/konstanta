import { describe, expect, it, vi } from 'vitest';
import {
  CameraFixed,
  CameraInitialFixed,
  FullContextSize,
  isInitialMap
} from './context';

const fakeStage = () => ({
  position: { set: vi.fn() },
  pivot: { set: vi.fn() }
});

describe('utils/context', () => {
  it('isInitialMap reconhece apenas o chunk 1/1', () => {
    expect(isInitialMap({ chunk: [1, 1] })).toBe(true);
    expect(isInitialMap({ chunk: [1, 2] })).toBe(false);
    expect(isInitialMap({ chunk: [2, 1] })).toBe(false);
  });

  it('CameraInitialFixed centraliza o stage na tela', () => {
    const stage = fakeStage();
    CameraInitialFixed(stage, { screen: { width: 800, height: 600 } });
    expect(stage.position.set).toHaveBeenCalledWith(400, 300);
  });

  it('CameraFixed segue o jogador', () => {
    const stage = fakeStage();
    CameraFixed(stage, { x: 100, y: 50 });
    expect(stage.pivot.set).toHaveBeenCalledWith(180, 130);
  });

  it('FullContextSize redimensiona o renderer junto com a janela', () => {
    const stage = fakeStage();
    const renderer = {
      resize: vi.fn(),
      screen: { width: 1024, height: 768 }
    };

    FullContextSize(renderer, stage);
    window.dispatchEvent(new Event('resize'));

    expect(renderer.resize).toHaveBeenCalledWith(
      window.innerWidth,
      window.innerHeight
    );
    expect(stage.position.set).toHaveBeenCalledWith(512, 384);
  });

  it('FullContextSize bloqueia o menu de contexto do navegador', () => {
    FullContextSize({ resize: vi.fn(), screen: {} }, fakeStage());

    const event = new MouseEvent('contextmenu', { cancelable: true });
    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
  });
});

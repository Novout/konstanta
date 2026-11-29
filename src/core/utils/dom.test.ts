import { describe, expect, it } from 'vitest';
import { setBackground } from './dom';

describe('utils/dom', () => {
  it('setBackground aplica a imagem de fundo do cenário no body', () => {
    setBackground('forest');

    const { style } = document.body;
    expect(style.background).toContain('./assets/background/forest.png');
    expect(style.backgroundSize).toBe('100% 100%');
  });
});

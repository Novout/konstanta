import { describe, expect, it } from 'vitest';
import { getBackground, setBackground } from './dom';

describe('utils/dom', () => {
  it('setBackground aplica a imagem de fundo do cenário no body', () => {
    setBackground('forest');

    const { style } = document.body;
    expect(style.background).toContain('./assets/background/forest.png');
    expect(style.backgroundSize).toBe('100% 100%');
  });

  it('getBackground devolve o fundo atual (para voltar a ele depois da loja)', () => {
    setBackground('winter');
    expect(getBackground()).toBe('winter');

    setBackground('store');
    expect(getBackground()).toBe('store');
  });
});

let current = 'forest';

export const setBackground = (bg) => {
  current = bg;
  const body = window.document.body;
  body.style.background = `#ffffff url('./assets/background/${bg}.png') no-repeat`;
  body.style.backgroundSize = '100% 100%';
};

/**
 * Fundo do cenário atual (para voltar a ele depois da loja).
 *
 * Current scenery background (to go back to it after the store).
 */
export const getBackground = () => current;

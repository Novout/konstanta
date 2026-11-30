import './outcome.css';

export type OutcomeResult = 'victory' | 'defeat';

export interface OutcomeScreenOptions {
  result: OutcomeResult;
  level: number;
  area: number[];
  onNewGame: () => void;
  onMenu: () => void;
}

// A fonte KitchenSink não tem acentos, como no resto do jogo.
// The KitchenSink font has no accents, as in the rest of the game.
const TEXTS: Record<OutcomeResult, { title: string; message: string }> = {
  victory: {
    title: 'Vitoria!',
    message: 'Voce atravessou a floresta e a neve.'
  },
  defeat: {
    title: 'Derrota',
    message: 'Sua jornada terminou.'
  }
};

const button = (label: string, onClick: () => void) => {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'outcome__button';
  element.textContent = label;
  element.addEventListener('click', onClick, { once: true });
  return element;
};

/**
 * Mostra a tela de vitória ou derrota por cima do jogo.
 *
 * Shows the victory or defeat screen on top of the game.
 */
export const showOutcomeScreen = ({
  result,
  level,
  area,
  onNewGame,
  onMenu
}: OutcomeScreenOptions) => {
  document.getElementById('__OUTCOME')?.remove();

  const overlay = document.createElement('div');
  overlay.id = '__OUTCOME';
  overlay.className = `outcome outcome--${result}`;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', '__OUTCOME_TITLE');

  const panel = document.createElement('div');
  panel.className = 'outcome__panel';

  const title = document.createElement('h1');
  title.id = '__OUTCOME_TITLE';
  title.className = 'outcome__title';
  title.textContent = TEXTS[result].title;

  const message = document.createElement('p');
  message.className = 'outcome__message';
  message.textContent = TEXTS[result].message;

  const stats = document.createElement('p');
  stats.className = 'outcome__stats';
  stats.textContent = `Nivel ${level} - Area ${area[0]}-${area[1]}`;

  const actions = document.createElement('div');
  actions.className = 'outcome__actions';
  const newGame = button('Novo Jogo', () => {
    overlay.remove();
    onNewGame();
  });
  actions.append(newGame, button('Menu', onMenu));

  panel.append(title, message, stats, actions);
  overlay.append(panel);
  document.body.append(overlay);
  newGame.focus();

  return overlay;
};

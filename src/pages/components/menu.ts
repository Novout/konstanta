import { hasSave } from '-/game/newgame/save';
import './menu.css';
import pkg from '../../index.json';

export const MenuOptions = (unmounted) => {
  const _main = document.querySelector('#base');
  const container = document.createElement('div');
  container.style.width = '100%';

  const title = document.createElement('h1');
  title.textContent = pkg.description;
  title.classList.add('title');
  title.style.marginBottom = '5rem';
  title.style.color = 'white';
  title.style.pointerEvents = 'none';

  container.classList.add('flex');
  container.style.flexFlow = 'column wrap';
  container.style.alignItems = 'center';
  container.style.zIndex = '10';
  container.style.backgroundColor = 'none';
  container.style.position = 'absolute';
  container.style.left = '50%';
  container.style.top = '50%';
  container.style.transform = 'translate(-50%, -50%)';

  const start = document.createElement('button');
  start.textContent = 'Iniciar Jogo';
  start.style.padding = '1rem 2rem';
  start.style.marginBottom = '1rem';
  start.style.border = '2px solid white';
  start.style.backgroundColor = 'rgba(255, 255, 255, 0)';
  start.style.color = 'white';
  start.style.borderRadius = '0.5rem';
  start.style.cursor = 'pointer';
  start.style.fontSize = '1.1rem';
  start.style.width = '15rem';
  start.addEventListener('click', () => openGame('NewGame'));

  const save = document.createElement('button');
  save.textContent = 'Carregar Jogo';
  save.style.padding = '1rem 2rem';
  save.style.border = '2px solid white';
  save.style.backgroundColor = 'rgba(255, 255, 255, 0)';
  save.style.color = 'white';
  save.style.borderRadius = '0.5rem';
  save.style.cursor = 'pointer';
  save.style.fontSize = '1.1rem';
  save.style.width = '15rem';
  if (!hasSave()) {
    save.disabled = true;
    save.style.opacity = '0.4';
    save.style.cursor = 'not-allowed';
  }
  save.addEventListener('click', () => {
    if (hasSave()) openGame('LoadGame');
  });

  // O jogo (PixiJS) só é baixado quando o jogador sai do menu.
  // The game (PixiJS) is only downloaded when the player leaves the menu.
  const openGame = async (action: 'NewGame' | 'LoadGame') => {
    start.disabled = true;
    save.disabled = true;

    const game = await import('-/game/newgame/create');
    unmounted();
    game[action]();
  };

  container.appendChild(title);
  container.appendChild(start);
  container.appendChild(save);
  _main?.appendChild(container);
};

export const MenuPackage = () => {
  const _main = document.querySelector('#base');

  const container = document.createElement('div');
  container.classList.add('package');

  const author = document.createElement('p');
  author.textContent = `Author ${pkg.author}`;
  author.style.marginBottom = '0.3rem';

  const version = document.createElement('p');
  version.textContent = `Konstanta ${pkg.version}`;
  version.style.marginBottom = '0.3rem';

  const pixi = document.createElement('p');
  pixi.textContent = `PIXI ${pkg.dependencies['pixi.js']}`;
  pixi.style.marginBottom = '0.3rem';

  const license = document.createElement('p');
  license.textContent = `License ${pkg.license}`;

  container.appendChild(author);
  container.appendChild(version);
  container.appendChild(pixi);
  container.appendChild(license);
  _main?.appendChild(container);
};

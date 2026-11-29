import { Application, Container } from '@/pixi/alias';
import { setApp } from '@/pixi/context';
import { setControllerContext } from '@/pixi/controller';
import { isInitialMap } from '@/utils/context';
import { clearListener } from '-/game/newgame/remove';
import type { ContextContainer } from '@/types';

export const createMap = async (context) => {
  const app = new Application();

  await app.init({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundAlpha: 0,
    antialias: true,
    resolution: 1
  });

  const container: ContextContainer = new Container();
  container.width = window.innerWidth;
  container.height = window.innerHeight;
  container.id_context = context.id;

  const stage = app.stage;
  const renderer = app.renderer;

  stage.addChild(container);
  document.body.appendChild(app.canvas);

  setApp(app);

  // O controller precisa do canvas novo antes de ser reiniciado.
  // The controller needs the new canvas before being reset.
  setControllerContext(app.canvas);

  if (!isInitialMap(context)) {
    clearListener();
  }

  return [app, stage, renderer, container] as const;
};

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

  if (!isInitialMap(context)) {
    clearListener();
  }

  setControllerContext(app.canvas);

  return [app, stage, renderer, container] as const;
};

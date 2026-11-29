import type { Application, Ticker } from 'pixi.js';

export const GameLoop = (
  { ticker }: Application,
  loop: (delta: number) => void
) => {
  ticker.add((time: Ticker) => loop(time.deltaTime));
};

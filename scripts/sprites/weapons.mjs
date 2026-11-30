/**
 * Gera a spritesheet do arco em pixel art.
 * Generates the bow spritesheet in pixel art.
 *
 *   node scripts/sprites/weapons.mjs
 *
 * Uma linha com 6 quadros de 32x32. O arco fica de pé, apontando para a
 * direita, com a empunhadura no centro do quadro (o jogo gira o sprite em
 * volta dela para mirar no mouse):
 * 0 = parado, 1 = flecha encaixada, 2 e 3 = puxando, 4 = corda toda puxada,
 * 5 = soltou (corda vibrando).
 *
 * One row of 6 frames of 32x32. The bow stands upright, pointing right, with
 * the grip at the frame center (the game rotates the sprite around it to aim
 * at the mouse):
 * 0 = rest, 1 = arrow nocked, 2 and 3 = drawing, 4 = full draw,
 * 5 = released (string vibrating).
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFrame, hex, outline, rect, writeSheet } from './pixel.mjs';

const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../public/assets/rig/weapons'
);

const COLORS = {
  wood: hex(0x9c6b3a),
  woodLight: hex(0xc9925a),
  grip: hex(0xd9c4a0),
  gripDark: hex(0x7a5230),
  outline: hex(0x3a2210),
  string: hex(0xf2ead8),
  shaft: hex(0xb08050),
  head: hex(0xcfd6dc),
  headDark: hex(0x6b7680),
  feather: hex(0xe8e2d0),
  featherRed: hex(0xd23c3c)
};

/** Coluna fixa da empunhadura (centro de giro). / Fixed grip column (rotation center). */
export const GRIP = { x: 20, y: 16 };
const HALF = 13; // metade da altura do arco / half the bow height

/** Linha de 1px (Bresenham). / 1px line (Bresenham). */
const line = (frame, x0, y0, x1, y1, color) => {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let error = dx + dy;

  for (;;) {
    frame.set(x0, y0, color);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * error;
    if (e2 >= dy) {
      error += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      error += dx;
      y0 += sy;
    }
  }
};

/**
 * Desenha um quadro do arco. `pull` é quanto a corda foi puxada (px),
 * `bend` o quanto os braços curvam, `arrow` se há flecha encaixada e
 * `snap` desloca a corda no quadro em que ela é solta.
 *
 * Draws one bow frame. `pull` is how far the string is drawn (px), `bend`
 * how much the limbs curve, `arrow` whether an arrow is nocked and `snap`
 * shifts the string on the frame it is released.
 */
const drawBow = ({ pull = 0, bend = 6, arrow = false, snap = 0 } = {}) => {
  const frame = createFrame();
  const curve = bend + Math.round(pull / 3);
  const tipX = GRIP.x - curve;

  // Braços do arco: curva que sai da empunhadura e volta nas pontas.
  // Bow limbs: a curve leaving the grip and coming back at the tips.
  for (let y = GRIP.y - HALF; y <= GRIP.y + HALF; y++) {
    const t = (y - GRIP.y) / HALF;
    const x = Math.round(tipX + curve * (1 - t * t));
    const thick = Math.abs(t) < 0.6 ? 2 : 1;
    rect(frame, x, y, thick, 1, COLORS.wood);
    frame.set(x + thick - 1, y, COLORS.woodLight);
  }

  // Empunhadura enrolada em couro. / Leather-wrapped grip.
  const gripX = GRIP.x - 1;
  rect(frame, gripX, GRIP.y - 3, 3, 7, COLORS.grip);
  for (const y of [GRIP.y - 2, GRIP.y, GRIP.y + 2]) {
    rect(frame, gripX, y, 3, 1, COLORS.gripDark);
  }

  outline(frame, COLORS.outline);

  // Corda: das pontas até o ponto puxado. / String: from the tips to the drawn point.
  const nockX = tipX - pull + snap;
  line(frame, tipX, GRIP.y - HALF, nockX, GRIP.y, COLORS.string);
  line(frame, nockX, GRIP.y, tipX, GRIP.y + HALF, COLORS.string);

  if (arrow) {
    // Haste, ponta de ferro e penas. / Shaft, iron tip and feathers.
    line(frame, nockX, GRIP.y, 27, GRIP.y, COLORS.shaft);
    for (const [x, y, color] of [
      [28, GRIP.y - 1, COLORS.headDark],
      [28, GRIP.y, COLORS.head],
      [28, GRIP.y + 1, COLORS.headDark],
      [29, GRIP.y, COLORS.head],
      [30, GRIP.y, COLORS.headDark],
      [nockX + 1, GRIP.y - 1, COLORS.feather],
      [nockX + 2, GRIP.y - 1, COLORS.featherRed],
      [nockX + 1, GRIP.y + 1, COLORS.feather],
      [nockX + 2, GRIP.y + 1, COLORS.featherRed]
    ]) {
      frame.set(x, y, color);
    }
  }

  return frame;
};

const bowSheet = [
  [
    drawBow(),
    drawBow({ arrow: true }),
    drawBow({ arrow: true, pull: 3 }),
    drawBow({ arrow: true, pull: 6, bend: 7 }),
    drawBow({ arrow: true, pull: 9, bend: 8 }),
    drawBow({ snap: 2 })
  ]
];

writeSheet(OUT, 'bow', bowSheet);

/**
 * Gera as spritesheets dos inimigos em pixel art (sem dependências).
 * Generates the enemy spritesheets in pixel art (no dependencies).
 *
 *   node scripts/sprites/enemies.mjs
 *
 * Cada spritesheet tem quadros de 32x32 em 4 linhas, com 4 quadros cada:
 * 0 = parado, 1 = andando, 2 = atacando, 3 = morrendo. Os inimigos olham
 * para a direita; o jogo espelha o sprite para a esquerda.
 *
 * Each spritesheet has 32x32 frames in 4 rows of 4 frames:
 * 0 = idle, 1 = move, 2 = attack, 3 = death. Enemies face right; the game
 * mirrors the sprite to face left.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const FRAME = 32;
const FRAMES = 4;
const ROWS = 4;
const OUT = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../public/assets/rig/enemies'
);

// ---------------------------------------------------------------- PNG ---

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const chunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
};

const encodePNG = (width, height, rgba) => {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bit depth
  header[9] = 6; // RGBA

  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ]);
};

// ------------------------------------------------------------ desenho ---

const hex = (value, alpha = 255) => [
  (value >> 16) & 0xff,
  (value >> 8) & 0xff,
  value & 0xff,
  alpha
];

/** Um quadro 32x32 com máscaras por cor. / A 32x32 frame painted by layers. */
const createFrame = () => ({
  pixels: new Array(FRAME * FRAME).fill(null),
  set(x, y, color) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= FRAME || y >= FRAME || !color) return;
    this.pixels[y * FRAME + x] = color;
  },
  get(x, y) {
    if (x < 0 || y < 0 || x >= FRAME || y >= FRAME) return null;
    return this.pixels[y * FRAME + x];
  }
});

/** Preenche uma elipse. / Fills an ellipse. */
const ellipse = (
  frame,
  cx,
  cy,
  rx,
  ry,
  color,
  { top = -Infinity, bottom = Infinity } = {}
) => {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    if (y < top || y > bottom) continue;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) frame.set(x, y, color);
    }
  }
};

const rect = (frame, x, y, width, height, color) => {
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) frame.set(x + i, y + j, color);
};

/** Contorno de 1px em volta de tudo que foi pintado. / 1px outline around everything painted. */
const outline = (frame, color) => {
  const painted = frame.pixels.map((pixel) => pixel !== null);
  for (let y = 0; y < FRAME; y++) {
    for (let x = 0; x < FRAME; x++) {
      if (painted[y * FRAME + x]) continue;
      const near = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ].some(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return (
          nx >= 0 &&
          ny >= 0 &&
          nx < FRAME &&
          ny < FRAME &&
          painted[ny * FRAME + nx]
        );
      });
      if (near) frame.set(x, y, color);
    }
  }
};

/** Sombra no chão, desenhada por baixo. / Ground shadow, drawn underneath. */
const shadow = (frame, cx, width) => {
  const color = [0, 0, 0, 70];
  for (
    let x = Math.round(cx - width / 2);
    x <= Math.round(cx + width / 2);
    x++
  ) {
    for (const y of [29, 30]) {
      if (!frame.get(x, y)) frame.set(x, y, color);
    }
  }
};

const fade = (frame, alpha) => {
  frame.pixels = frame.pixels.map((pixel) =>
    pixel ? [pixel[0], pixel[1], pixel[2], Math.round(pixel[3] * alpha)] : null
  );
};

// -------------------------------------------------------------- slime ---

const SLIME = {
  body: hex(0x9b5de5),
  light: hex(0xc9a7f5),
  dark: hex(0x6a3bb0),
  outline: hex(0x2e1250),
  eye: hex(0xffffff),
  pupil: hex(0x1a0b2e),
  mouth: hex(0x2e1250)
};

/**
 * Slime: uma gota que se achata e estica. `squash` > 0 achata, < 0 estica.
 * Slime: a blob that squashes and stretches. `squash` > 0 flattens, < 0 stretches.
 */
const drawSlime = ({
  squash = 0,
  lift = 0,
  lean = 0,
  mouth = 0,
  alpha = 1
} = {}) => {
  const frame = createFrame();
  const rx = 10 + squash * 1.2;
  const ry = Math.max(3, 9 - squash * 1.4);
  const cx = 16 + lean;
  const ground = 28 - lift;
  const cy = ground - ry + 1;

  ellipse(frame, cx, cy, rx, ry, SLIME.body, { bottom: ground });
  ellipse(frame, cx, cy + ry * 0.45, rx * 0.95, ry * 0.5, SLIME.dark, {
    top: Math.round(cy + ry * 0.35),
    bottom: ground
  });
  ellipse(frame, cx - rx * 0.45, cy - ry * 0.4, 2, 1.5, SLIME.light);

  if (ry > 4) {
    const eyeY = Math.round(cy - ry * 0.15);
    for (const ex of [cx + 1, cx + 6]) {
      rect(frame, Math.round(ex), eyeY, 3, 3, SLIME.eye);
      rect(frame, Math.round(ex) + 1, eyeY + 1, 2, 2, SLIME.pupil);
    }
    if (mouth > 0) {
      rect(frame, Math.round(cx + 2), eyeY + 4, 5, mouth, SLIME.mouth);
    } else {
      rect(frame, Math.round(cx + 3), eyeY + 4, 3, 1, SLIME.mouth);
    }
  }

  outline(frame, SLIME.outline);
  shadow(frame, cx, rx * 1.6);
  if (alpha < 1) fade(frame, alpha);
  return frame;
};

const slimeSheet = [
  // parado / idle
  [
    drawSlime({ squash: 0 }),
    drawSlime({ squash: 0.6 }),
    drawSlime({ squash: 1 }),
    drawSlime({ squash: 0.6 })
  ],
  // andando (pulando) / move (hopping)
  [
    drawSlime({ squash: 1.2 }),
    drawSlime({ squash: -0.8, lift: 3, lean: 1 }),
    drawSlime({ squash: -0.5, lift: 5, lean: 2 }),
    drawSlime({ squash: 1.4, lean: 1 })
  ],
  // atacando (bote) / attack (lunge)
  [
    drawSlime({ squash: 1.8, lean: -1 }),
    drawSlime({ squash: -1, lean: 3, lift: 2, mouth: 2 }),
    drawSlime({ squash: -0.6, lean: 5, lift: 1, mouth: 3 }),
    drawSlime({ squash: 0.8, lean: 2 })
  ],
  // morrendo (derrete) / death (melts)
  [
    drawSlime({ squash: 2.5 }),
    drawSlime({ squash: 3.5, alpha: 0.85 }),
    drawSlime({ squash: 4.2, alpha: 0.6 }),
    drawSlime({ squash: 4.5, alpha: 0.3 })
  ]
];

// ------------------------------------------------------------ cogumelo ---

const FUNGUS = {
  cap: hex(0xd63c3c),
  capLight: hex(0xf06a5a),
  capDark: hex(0x97222a),
  spot: hex(0xfff3e0),
  stem: hex(0xf1dfc0),
  stemDark: hex(0xc9b08a),
  outline: hex(0x3a1414),
  eye: hex(0x2a1a10),
  foot: hex(0x8a6a48)
};

/**
 * Fungo: chapéu vermelho com pintas, tronco com rosto e pezinhos.
 * Fungus: red spotted cap, a stem with a face and little feet.
 */
const drawFungus = ({
  bob = 0,
  step = 0,
  tilt = 0,
  lean = 0,
  squash = 0,
  alpha = 1
} = {}) => {
  const frame = createFrame();
  const cx = 16 + lean;
  const ground = 28;
  const stemTop = 15 + bob + squash;
  const stemHeight = ground - stemTop - 2;

  // pés / feet
  rect(frame, cx - 5 + step, ground - 2, 4, 2, FUNGUS.foot);
  rect(frame, cx + 2 - step, ground - 2, 4, 2, FUNGUS.foot);

  // tronco / stem
  rect(frame, cx - 5, stemTop, 10, stemHeight, FUNGUS.stem);
  rect(frame, cx - 5, stemTop, 2, stemHeight, FUNGUS.stemDark);

  // rosto / face
  const eyeY = stemTop + 3;
  rect(frame, cx + 1, eyeY, 2, 3, FUNGUS.eye);
  rect(frame, cx - 2, eyeY, 2, 3, FUNGUS.eye);
  rect(frame, cx - 1, eyeY + 5, 3, 1, FUNGUS.eye);

  // chapéu / cap
  const capX = cx + tilt;
  const capY = stemTop + 1 + Math.abs(tilt) * 0.3;
  ellipse(frame, capX, capY, 11 - squash * 0.5, 8 - squash, FUNGUS.cap, {
    bottom: Math.round(capY)
  });
  ellipse(frame, capX - 3, capY - 5, 4, 2, FUNGUS.capLight);
  rect(frame, Math.round(capX) - 10, Math.round(capY), 20, 1, FUNGUS.capDark);
  for (const [sx, sy, size] of [
    [-6, -4, 2],
    [2, -6, 3],
    [6, -2, 2],
    [-1, -2, 1]
  ]) {
    rect(
      frame,
      Math.round(capX + sx),
      Math.round(capY + sy),
      size,
      size,
      FUNGUS.spot
    );
  }

  outline(frame, FUNGUS.outline);
  shadow(frame, cx, 16);
  if (alpha < 1) fade(frame, alpha);
  return frame;
};

const fungusSheet = [
  // parado / idle
  [
    drawFungus({ bob: 0 }),
    drawFungus({ bob: 1 }),
    drawFungus({ bob: 1, squash: 1 }),
    drawFungus({ bob: 0 })
  ],
  // andando / move
  [
    drawFungus({ step: 1, lean: 0 }),
    drawFungus({ step: 0, bob: -1, lean: 1 }),
    drawFungus({ step: -1, lean: 1 }),
    drawFungus({ step: 0, bob: -1, lean: 0 })
  ],
  // atacando (cabeçada) / attack (headbutt)
  [
    drawFungus({ tilt: -2, lean: -1, squash: 1 }),
    drawFungus({ tilt: 2, lean: 1 }),
    drawFungus({ tilt: 3, lean: 1, bob: 1 }),
    drawFungus({ tilt: 1, lean: 0 })
  ],
  // morrendo (murcha) / death (wilts)
  [
    drawFungus({ squash: 2, tilt: 1 }),
    drawFungus({ squash: 3, tilt: 2, bob: 3, alpha: 0.85 }),
    drawFungus({ squash: 4, tilt: 3, bob: 5, alpha: 0.6 }),
    drawFungus({ squash: 4, tilt: 3, bob: 6, alpha: 0.3 })
  ]
];

// ---------------------------------------------------------- montagem ---

const writeSheet = (name, rows) => {
  const width = FRAME * FRAMES;
  const height = FRAME * ROWS;
  const rgba = Buffer.alloc(width * height * 4);

  rows.forEach((frames, row) =>
    frames.forEach((frame, column) =>
      frame.pixels.forEach((pixel, index) => {
        if (!pixel) return;
        const x = column * FRAME + (index % FRAME);
        const y = row * FRAME + Math.floor(index / FRAME);
        pixel.forEach(
          (value, channel) => (rgba[(y * width + x) * 4 + channel] = value)
        );
      })
    )
  );

  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${name}.png`), encodePNG(width, height, rgba));
  console.log(`${name}.png (${width}x${height})`);
};

writeSheet('slime', slimeSheet);
writeSheet('fungus', fungusSheet);

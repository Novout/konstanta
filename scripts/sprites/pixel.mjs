/**
 * Ferramentas de pixel art dos geradores de sprites: quadros 32x32, formas,
 * contorno e um codificador de PNG sem dependências.
 *
 * Pixel art tools for the sprite generators: 32x32 frames, shapes, outline and
 * a dependency-free PNG encoder.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

export const FRAME = 32;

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

export const encodePNG = (width, height, rgba) => {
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

export const hex = (value, alpha = 255) => [
  (value >> 16) & 0xff,
  (value >> 8) & 0xff,
  value & 0xff,
  alpha
];

/** Um quadro 32x32 com máscaras por cor. / A 32x32 frame painted by layers. */
export const createFrame = () => ({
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
export const ellipse = (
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

export const rect = (frame, x, y, width, height, color) => {
  for (let j = 0; j < height; j++)
    for (let i = 0; i < width; i++) frame.set(x + i, y + j, color);
};

/** Contorno de 1px em volta de tudo que foi pintado. / 1px outline around everything painted. */
export const outline = (frame, color) => {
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
export const shadow = (frame, cx, width) => {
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

export const fade = (frame, alpha) => {
  frame.pixels = frame.pixels.map((pixel) =>
    pixel ? [pixel[0], pixel[1], pixel[2], Math.round(pixel[3] * alpha)] : null
  );
};

// ---------------------------------------------------------- montagem ---

export const writeSheet = (outDir, name, rows) => {
  const width = FRAME * Math.max(...rows.map((frames) => frames.length));
  const height = FRAME * rows.length;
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

  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${name}.png`), encodePNG(width, height, rgba));
  console.log(`${name}.png (${width}x${height})`);
};

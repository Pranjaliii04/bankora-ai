/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

type RGBA = [number, number, number, number];

function hexToRgba(hex: string, alpha = 255): RGBA {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    alpha,
  ];
}

// CRC32 table for PNG chunk integrity
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

function encodePng(width: number, height: number, pixels: Uint8Array): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0
    pixels.subarray(y * width * 4, (y + 1) * width * 4).forEach((v, idx) => {
      raw[rowStart + 1 + idx] = v;
    });
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function pointInRoundedRect(
  x: number,
  y: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  radius: number
): boolean {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + radius, Math.min(x, rx + rw - radius));
  const cy = Math.max(ry + radius, Math.min(y, ry + rh - radius));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

function pointInTriangle(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number
): boolean {
  const v0x = cx - ax;
  const v0y = cy - ay;
  const v1x = bx - ax;
  const v1y = by - ay;
  const v2x = px - ax;
  const v2y = py - ay;

  const dot00 = v0x * v0x + v0y * v0y;
  const dot01 = v0x * v1x + v0y * v1y;
  const dot02 = v0x * v2x + v0y * v2y;
  const dot11 = v1x * v1x + v1y * v1y;
  const dot12 = v1x * v2x + v1y * v2y;

  const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
  const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
  const v = (dot00 * dot12 - dot01 * dot02) * invDenom;

  return u >= 0 && v >= 0 && u + v <= 1;
}

function sampleIconPixel(nx: number, ny: number, maskable: boolean): RGBA {
  const navy = hexToRgba('#0c1a30');
  const sky = hexToRgba('#38BDF8');
  const white = hexToRgba('#F8FAFC');
  const teal = hexToRgba('#0D9488');
  const slate = hexToRgba('#94A3B8');
  const transparent: RGBA = [0, 0, 0, 0];

  // For maskable icons, background must be full-bleed square and logo sits inside 72% central safe zone
  let gx: number;
  let gy: number;
  if (maskable) {
    const scale = 0.72;
    const offset = (1 - scale) / 2;
    gx = ((nx - offset) / scale) * 28;
    gy = ((ny - offset) / scale) * 28;
  } else {
    gx = nx * 28;
    gy = ny * 28;
  }

  // Outer container background
  if (!maskable) {
    if (!pointInRoundedRect(gx, gy, 0, 0, 28, 28, 6)) {
      return transparent;
    }
  }

  // Pediment roof triangle: (14,5) (5.5,10) (22.5,10)
  if (pointInTriangle(gx, gy, 14, 5, 5.5, 10, 22.5, 10)) {
    return sky;
  }

  // Banking pillars
  if (pointInRoundedRect(gx, gy, 7, 11.5, 2.5, 8.5, 0.8)) return white;
  if (pointInRoundedRect(gx, gy, 12.75, 11.5, 2.5, 8.5, 0.8)) return white;
  if (pointInRoundedRect(gx, gy, 18.5, 11.5, 2.5, 8.5, 0.8)) return teal;

  // Base foundation platform
  if (pointInRoundedRect(gx, gy, 4.5, 21.5, 19, 2.5, 0.8)) return slate;

  return navy;
}

function renderIcon(size: number, maskable: boolean): Buffer {
  const pixels = new Uint8Array(size * size * 4);
  const subSamples = 4; // 4x4 supersampling for clean anti-aliasing
  const totalSamples = subSamples * subSamples;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      for (let sy = 0; sy < subSamples; sy++) {
        for (let sx = 0; sx < subSamples; sx++) {
          const nx = (x + (sx + 0.5) / subSamples) / size;
          const ny = (y + (sy + 0.5) / subSamples) / size;
          const [sr, sg, sb, sa] = sampleIconPixel(nx, ny, maskable);
          r += sr * (sa / 255);
          g += sg * (sa / 255);
          b += sb * (sa / 255);
          a += sa;
        }
      }

      const avgA = a / totalSamples;
      const idx = (y * size + x) * 4;
      if (avgA > 0) {
        const alphaNorm = avgA / 255;
        pixels[idx] = Math.round(r / totalSamples / alphaNorm);
        pixels[idx + 1] = Math.round(g / totalSamples / alphaNorm);
        pixels[idx + 2] = Math.round(b / totalSamples / alphaNorm);
        pixels[idx + 3] = Math.round(avgA);
      } else {
        pixels[idx] = 0;
        pixels[idx + 1] = 0;
        pixels[idx + 2] = 0;
        pixels[idx + 3] = 0;
      }
    }
  }

  return encodePng(size, size, pixels);
}

const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const targets = [
  { file: 'pwa-192x192.png', size: 192, maskable: false },
  { file: 'pwa-512x512.png', size: 512, maskable: false },
  { file: 'pwa-maskable-512x512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: true },
];

for (const t of targets) {
  const png = renderIcon(t.size, t.maskable);
  const outPath = path.join(publicDir, t.file);
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${t.file} (${t.size}x${t.size}, ${png.length} bytes)`);
}

/**
 * Proves why LinQR forces error correction level H when a logo is added.
 *
 * We build the same QR code the app shows, cover the centre with a "logo"
 * (random pixels, the way a real logo hides modules), and try to decode it
 * with jsQR, a real QR reader.
 */
import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { DEFAULT_LOGO_RATIO, MAX_LOGO_RATIO, QUIET_ZONE } from '../src/lib/qr.js';

const SCALE = 8;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function render(text, level, logoRatio, seed = 1) {
  const qr = QRCode.create(text, { errorCorrectionLevel: level });
  const n = qr.modules.size;
  const total = (n + QUIET_ZONE * 2) * SCALE;
  const data = new Uint8ClampedArray(total * total * 4).fill(255);
  const set = (x, y, dark) => {
    const i = (y * total + x) * 4;
    const v = dark ? 0 : 255;
    data[i] = data[i + 1] = data[i + 2] = v;
  };
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.modules.get(r, c)) continue;
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) set((c + QUIET_ZONE) * SCALE + dx, (r + QUIET_ZONE) * SCALE + dy, true);
      }
    }
  }
  if (logoRatio > 0) {
    // Like qrcode.react, the logo is sized against the code (without margin) and centred.
    const codePx = n * SCALE;
    const side = Math.round(codePx * logoRatio);
    const start = Math.round(QUIET_ZONE * SCALE + (codePx - side) / 2);
    const rand = seeded(seed);
    for (let y = start; y < start + side; y += SCALE / 2) {
      for (let x = start; x < start + side; x += SCALE / 2) {
        const dark = rand() < 0.5;
        for (let dy = 0; dy < SCALE / 2; dy++) for (let dx = 0; dx < SCALE / 2; dx++) set(x + dx, y + dy, dark);
      }
    }
  }
  return { data, size: total };
}

function decodes(text, level, ratio, seed) {
  const { data, size } = render(text, level, ratio, seed);
  const result = jsQR(data, size, size);
  return result !== null && result.data === text;
}

const URLS = [
  'https://github.com/syntax-error002/link-to-QR-with-custom-logo',
  'https://example.com/menu?table=12',
  'https://www.instagram.com/',
];

describe('QR scannability with a logo', () => {
  it('plain codes decode at every level', () => {
    for (const url of URLS) for (const level of ['L', 'M', 'Q', 'H']) expect(decodes(url, level, 0)).toBe(true);
  });

  it('level H survives the default and the largest allowed logo', () => {
    for (const url of URLS) {
      for (const seed of [1, 2, 3]) {
        expect(decodes(url, 'H', DEFAULT_LOGO_RATIO, seed)).toBe(true);
        expect(decodes(url, 'H', MAX_LOGO_RATIO, seed)).toBe(true);
      }
    }
  });

  it('level L (the old default) fails most of the time with the same logo', () => {
    // 20 links x 5 different "logos". In our runs about 4 in 5 of these fail to decode.
    const links = Array.from({ length: 20 }, (_, i) => `https://example.com/page/${i}?ref=insta${i * 7}`);
    let failures = 0;
    let attempts = 0;
    for (const url of links) {
      for (const seed of [1, 2, 3, 4, 5]) {
        attempts++;
        if (!decodes(url, 'L', DEFAULT_LOGO_RATIO, seed)) failures++;
        expect(decodes(url, 'H', DEFAULT_LOGO_RATIO, seed)).toBe(true);
      }
    }
    expect(failures / attempts).toBeGreaterThan(0.5);
  });
});

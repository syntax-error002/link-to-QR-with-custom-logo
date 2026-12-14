/**
 * Pure helpers for LinQR. No React, no DOM, so they are easy to test.
 */

export const LEVELS = ['L', 'M', 'Q', 'H'];

export const LEVEL_INFO = {
  L: 'Low (~7% recoverable)',
  M: 'Medium (~15% recoverable)',
  Q: 'Quartile (~25% recoverable)',
  H: 'High (~30% recoverable)',
};

/** Largest logo width as a share of the code's width that stays scannable at level H. */
export const MAX_LOGO_RATIO = 0.25;
export const MIN_LOGO_RATIO = 0.1;
export const DEFAULT_LOGO_RATIO = 0.2;

/** Quiet zone in modules. The QR spec asks for 4. */
export const QUIET_ZONE = 4;

/** Longest text a version 40 code can hold at level H in byte mode. */
export const MAX_LENGTH_AT_H = 1273;

export const MAX_LOGO_BYTES = 2 * 1024 * 1024;

/** A logo hides modules, so always use the strongest error correction with one. */
export function effectiveLevel(level, hasLogo) {
  if (hasLogo) return 'H';
  return LEVELS.includes(level) ? level : 'M';
}

export function clampLogoRatio(ratio) {
  const n = Number(ratio);
  if (!Number.isFinite(n)) return DEFAULT_LOGO_RATIO;
  return Math.min(MAX_LOGO_RATIO, Math.max(MIN_LOGO_RATIO, n));
}

/** imageSettings for qrcode.react, or undefined when there is no logo. */
export function logoSettings(src, size, ratio) {
  if (!src) return undefined;
  const side = Math.round(size * clampLogoRatio(ratio));
  return { src, width: side, height: side, excavate: true };
}

/** Accepts #rgb or #rrggbb, returns lower-case #rrggbb or null. */
export function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return '#' + [...v.slice(1)].map((c) => c + c).join('');
  return null;
}

function channel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG relative luminance of a hex colour. */
export function luminance(hex) {
  const h = normalizeHex(hex);
  if (!h) throw new Error(`Invalid colour: ${hex}`);
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two hex colours, from 1 to 21. */
export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Byte length in UTF-8, which is what QR byte mode stores. */
export function utf8Length(text) {
  return new TextEncoder().encode(text).length;
}

/**
 * Problems that make a code hard or impossible to scan.
 * Returns [{ level: 'error' | 'warning', message }].
 */
export function qrIssues({ value, fgColor, bgColor }) {
  const issues = [];
  if (!value || !value.trim()) {
    issues.push({ level: 'error', message: 'Enter a link or some text to encode.' });
  } else if (utf8Length(value) > MAX_LENGTH_AT_H) {
    issues.push({
      level: 'error',
      message: `That's too long for a QR code with a logo (${utf8Length(value)} of ${MAX_LENGTH_AT_H} bytes). Try a shorter link.`,
    });
  }

  const fg = normalizeHex(fgColor);
  const bg = normalizeHex(bgColor);
  if (!fg || !bg) {
    issues.push({ level: 'error', message: 'Colours must be hex values like #1a1a1a.' });
    return issues;
  }

  const ratio = contrastRatio(fg, bg);
  if (ratio < 3) {
    issues.push({
      level: 'warning',
      message: `Low contrast (${ratio.toFixed(1)}:1). Many phones won't scan this. Aim for at least 4:1.`,
    });
  }
  if (luminance(fg) > luminance(bg)) {
    issues.push({
      level: 'warning',
      message: 'Light code on a dark background is inverted. Some scanner apps can\'t read inverted codes.',
    });
  }
  return issues;
}

/** True when the value looks like a web link, used for the preview label. */
export function looksLikeUrl(value) {
  try {
    const u = new URL(value.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Safe file name for downloads, based on the encoded link. */
export function downloadName(value, ext) {
  let base = 'qrcode';
  if (looksLikeUrl(value)) {
    base = new URL(value.trim()).hostname.replace(/^www\./, '') || base;
  }
  base = base.replace(/[^a-z0-9.-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'qrcode';
  return `${base}-qr.${ext}`;
}

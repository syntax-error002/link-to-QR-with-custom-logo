import { describe, expect, it } from 'vitest';
import {
  clampLogoRatio,
  contrastRatio,
  downloadName,
  effectiveLevel,
  logoSettings,
  looksLikeUrl,
  normalizeHex,
  qrIssues,
  MAX_LOGO_RATIO,
} from '../src/lib/qr.js';

describe('effectiveLevel', () => {
  it('forces H whenever a logo is present', () => {
    for (const level of ['L', 'M', 'Q', 'H']) expect(effectiveLevel(level, true)).toBe('H');
  });
  it('keeps the chosen level without a logo and falls back to M', () => {
    expect(effectiveLevel('L', false)).toBe('L');
    expect(effectiveLevel('nope', false)).toBe('M');
  });
});

describe('logo settings', () => {
  it('clamps the logo ratio to a scannable range', () => {
    expect(clampLogoRatio(0.9)).toBe(MAX_LOGO_RATIO);
    expect(clampLogoRatio(0)).toBe(0.1);
    expect(clampLogoRatio('abc')).toBe(0.2);
  });
  it('builds excavated image settings only when a logo exists', () => {
    expect(logoSettings(null, 256, 0.2)).toBeUndefined();
    expect(logoSettings('data:x', 1000, 0.2)).toEqual({ src: 'data:x', width: 200, height: 200, excavate: true });
  });
});

describe('colours', () => {
  it('normalises hex values', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex(' #112233 ')).toBe('#112233');
    expect(normalizeHex('red')).toBeNull();
  });
  it('computes WCAG contrast', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });
});

describe('qrIssues', () => {
  it('is happy with dark-on-light', () => {
    expect(qrIssues({ value: 'https://github.com', fgColor: '#000000', bgColor: '#ffffff' })).toEqual([]);
  });
  it('flags empty input, low contrast and inverted colours', () => {
    expect(qrIssues({ value: ' ', fgColor: '#000', bgColor: '#fff' })[0].level).toBe('error');
    const low = qrIssues({ value: 'x', fgColor: '#999999', bgColor: '#aaaaaa' });
    expect(low.some((i) => i.message.includes('Low contrast'))).toBe(true);
    const inverted = qrIssues({ value: 'x', fgColor: '#ffffff', bgColor: '#000000' });
    expect(inverted.some((i) => i.message.includes('inverted'))).toBe(true);
  });
  it('flags text that cannot fit at level H', () => {
    const issues = qrIssues({ value: 'a'.repeat(1300), fgColor: '#000', bgColor: '#fff' });
    expect(issues[0].message).toMatch(/too long/);
  });
});

describe('download names', () => {
  it('uses the host name for links', () => {
    expect(downloadName('https://www.github.com/x', 'png')).toBe('github.com-qr.png');
    expect(looksLikeUrl('javascript:alert(1)')).toBe(false);
  });
  it('falls back for plain text', () => {
    expect(downloadName('hello world', 'svg')).toBe('qrcode-qr.svg');
  });
});

import { useId, useMemo, useRef, useState } from 'react';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { FaGithub, FaLink } from 'react-icons/fa';
import { FiDownload, FiTrash2, FiUpload } from 'react-icons/fi';
import {
  DEFAULT_LOGO_RATIO,
  LEVELS,
  LEVEL_INFO,
  MAX_LOGO_BYTES,
  MAX_LOGO_RATIO,
  MIN_LOGO_RATIO,
  QUIET_ZONE,
  downloadName,
  effectiveLevel,
  logoSettings,
  normalizeHex,
  qrIssues,
} from './lib/qr.js';
import './App.css';

const PREVIEW_SIZE = 280;
const EXPORT_SIZE = 1024;
const REPO_URL = 'https://github.com/syntax-error002/link-to-QR-with-custom-logo';

function ColorField({ label, value, onChange }) {
  const id = useId();
  const [text, setText] = useState(value);
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setText(value);
  }

  return (
    <div className="color-field">
      <label htmlFor={id}>{label}</label>
      <div className="color-inputs">
        <input id={id} type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        <input
          type="text"
          aria-label={`${label} hex value`}
          value={text}
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            const hex = normalizeHex(e.target.value);
            if (hex) onChange(hex);
          }}
        />
      </div>
    </div>
  );
}

function triggerDownload(href, filename) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function App() {
  const [value, setValue] = useState('https://github.com/syntax-error002');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [level, setLevel] = useState('M');
  const [logo, setLogo] = useState(null);
  const [logoRatio, setLogoRatio] = useState(DEFAULT_LOGO_RATIO);
  const [logoError, setLogoError] = useState('');
  const exportCanvasRef = useRef(null);
  const exportSvgRef = useRef(null);
  const fileInputRef = useRef(null);

  const issues = useMemo(() => qrIssues({ value, fgColor, bgColor }), [value, fgColor, bgColor]);
  const blocked = issues.some((i) => i.level === 'error');
  const qrLevel = effectiveLevel(level, Boolean(logo));

  const handleLogoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Please choose an image file (PNG, JPG, SVG or WebP).');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('That image is over 2 MB. Please use a smaller logo.');
      return;
    }
    setLogoError('');
    const reader = new FileReader();
    reader.onload = () => setLogo(reader.result);
    reader.onerror = () => setLogoError('Could not read that file.');
    reader.readAsDataURL(file);
  };

  const downloadPng = () => {
    const canvas = exportCanvasRef.current;
    if (!canvas) return;
    triggerDownload(canvas.toDataURL('image/png'), downloadName(value, 'png'));
  };

  const downloadSvg = () => {
    const svg = exportSvgRef.current;
    if (!svg) return;
    const markup = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${markup}`], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, downloadName(value, 'svg'));
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const shared = {
    value: blocked ? ' ' : value,
    level: qrLevel,
    fgColor,
    bgColor,
    marginSize: QUIET_ZONE,
    title: 'QR code',
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <FaLink className="logo-icon" aria-hidden="true" />
          LinQR
        </div>
        <a className="header-link" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <FaGithub aria-hidden="true" /> Star on GitHub
        </a>
      </header>

      <main className="main-content">
        <div className="app-container">
          <section className="panel customization-panel" aria-labelledby="customize-title">
            <h1 id="customize-title" className="title">
              QR codes with your logo, that still scan
            </h1>
            <p className="subtitle">Free, no sign-up, and nothing leaves your browser.</p>

            <label className="field-label" htmlFor="qr-value">
              Link or text
            </label>
            <textarea
              id="qr-value"
              className="text-input"
              rows={2}
              value={value}
              placeholder="https://your-site.com"
              onChange={(e) => setValue(e.target.value)}
            />

            <h2 className="section-title">Colours</h2>
            <div className="color-pickers">
              <ColorField label="Code" value={fgColor} onChange={setFgColor} />
              <ColorField label="Background" value={bgColor} onChange={setBgColor} />
            </div>

            <h2 className="section-title">Logo</h2>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleLogoUpload}
              data-testid="logo-input"
            />
            <div className="button-row">
              <button type="button" className="btn btn-outline" onClick={() => fileInputRef.current?.click()}>
                <FiUpload aria-hidden="true" /> {logo ? 'Change logo' : 'Upload logo'}
              </button>
              {logo && (
                <button type="button" className="btn btn-ghost" onClick={() => setLogo(null)}>
                  <FiTrash2 aria-hidden="true" /> Remove
                </button>
              )}
            </div>
            {logoError && (
              <p className="issue error" role="alert">
                {logoError}
              </p>
            )}
            {logo && (
              <div className="range-field">
                <label htmlFor="logo-size">Logo size: {Math.round(logoRatio * 100)}%</label>
                <input
                  id="logo-size"
                  type="range"
                  min={MIN_LOGO_RATIO}
                  max={MAX_LOGO_RATIO}
                  step={0.01}
                  value={logoRatio}
                  onChange={(e) => setLogoRatio(Number(e.target.value))}
                />
              </div>
            )}

            <h2 className="section-title">Error correction</h2>
            <select
              aria-label="Error correction level"
              className="text-input"
              value={qrLevel}
              disabled={Boolean(logo)}
              onChange={(e) => setLevel(e.target.value)}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}: {LEVEL_INFO[l]}
                </option>
              ))}
            </select>
            <p className="hint">
              {logo
                ? 'Locked to High while a logo is on, so the hidden part of the code can be recovered.'
                : 'Higher levels survive scratches and smudges but make a denser code.'}
            </p>
          </section>

          <section className="panel qr-code-preview" aria-labelledby="preview-title">
            <h2 id="preview-title" className="title">
              Preview
            </h2>
            <div className={`qr-code-container ${blocked ? 'is-blocked' : ''}`}>
              <QRCodeSVG {...shared} size={PREVIEW_SIZE} imageSettings={logoSettings(logo, PREVIEW_SIZE, logoRatio)} />
            </div>

            <ul className="issues" aria-live="polite">
              {issues.map((issue) => (
                <li key={issue.message} className={`issue ${issue.level}`}>
                  {issue.message}
                </li>
              ))}
            </ul>

            <div className="button-row">
              <button type="button" className="btn btn-primary" onClick={downloadPng} disabled={blocked}>
                <FiDownload aria-hidden="true" /> PNG
              </button>
              <button type="button" className="btn btn-outline" onClick={downloadSvg} disabled={blocked}>
                <FiDownload aria-hidden="true" /> SVG
              </button>
            </div>
            <p className="hint">PNG is {EXPORT_SIZE}×{EXPORT_SIZE} px with a proper quiet zone, ready for print.</p>

            {/* Full-size copies used only for downloads. */}
            <div className="export-only" aria-hidden="true">
              <QRCodeCanvas
                {...shared}
                ref={exportCanvasRef}
                size={EXPORT_SIZE}
                imageSettings={logoSettings(logo, EXPORT_SIZE, logoRatio)}
              />
              <QRCodeSVG
                {...shared}
                ref={exportSvgRef}
                size={EXPORT_SIZE}
                imageSettings={logoSettings(logo, EXPORT_SIZE, logoRatio)}
              />
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <FaGithub aria-hidden="true" /> Source on GitHub
        </a>
        <span>MIT licensed · Made by Shaswat Kureel</span>
      </footer>
    </div>
  );
}

# 🔗 LinQR: QR codes with your logo, that still scan

[![CI](https://github.com/syntax-error002/link-to-QR-with-custom-logo/actions/workflows/ci.yml/badge.svg)](https://github.com/syntax-error002/link-to-QR-with-custom-logo/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-F8E71C.svg?labelColor=000)](https://syntax-error002.github.io/link-to-QR-with-custom-logo/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Bundle](https://img.shields.io/badge/gzipped-~73%20kB-10b981.svg)

Put your logo in the middle of a QR code, pick your colours, and download a print-ready PNG or SVG. Free, no sign-up, no watermark, and nothing leaves your browser.

### 👉 [Make a QR code now](https://syntax-error002.github.io/link-to-QR-with-custom-logo/)

---

## The problem with most "QR code with logo" tools

A logo covers part of the code. A QR code can only recover a damaged area if it was made with enough **error correction**, and many generators (including the first version of this one) default to the lowest level, **L**, which recovers about 7%.

We tested it. With a logo covering 20% of the code's width:

| Error correction | Decoded by a real QR reader |
|---|---|
| L (old default) | 21 of 100 codes |
| M, Q, H | 100 of 100 codes |

So LinQR **switches to level H automatically as soon as you add a logo**, caps the logo at a size that stays scannable, and adds the 4-module quiet zone the QR spec asks for. The test that produced the table above is in [`test/scannability.test.js`](test/scannability.test.js): it builds each code, covers the centre with a random "logo", and decodes it with [jsQR](https://github.com/cozmo/jsQR).

## Features

- **Logo that scans:** error correction locked to High with a logo, logo size slider limited to 10-25%.
- **Your colours:** colour pickers plus hex fields, with warnings for low contrast or inverted (light-on-dark) codes that many scanners can't read.
- **Any text:** links, Wi-Fi strings, UPI IDs, plain text. It warns you if the text is too long to fit.
- **Print-ready downloads:** 1024 × 1024 PNG or a vector SVG with the logo embedded, named after the link's site.
- **Private:** the logo is read with `FileReader` and never uploaded.

## Run it locally

```bash
git clone https://github.com/syntax-error002/link-to-QR-with-custom-logo.git
cd link-to-QR-with-custom-logo
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Unit, component and scannability tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Production build into `dist/` |

## How it's built

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- [qrcode.react](https://github.com/zpao/qrcode.react) for rendering (SVG for the preview, canvas for PNG export)
- `src/lib/qr.js`: small, dependency-free helpers for error correction, logo sizing, colour contrast and file names, all unit tested
- No UI framework: the whole app is about 73 kB gzipped

```
src/
├── App.jsx        # UI
├── App.css        # Styles
└── lib/qr.js      # Pure helpers (tested)
test/
├── qr.test.js             # Helper unit tests
├── App.test.jsx           # Component tests (Testing Library)
└── scannability.test.js   # Decodes real codes with and without a logo
```

## Contributing

Issues and pull requests are welcome. Some ideas:

- [ ] Rounded or dotted module styles
- [ ] Preset templates (Wi-Fi, UPI, vCard)
- [ ] Copy image to clipboard

Please run `npm test` and `npm run lint` before opening a PR.

## License

[MIT](LICENSE) © Shaswat Kureel

If LinQR saved you from a QR code that wouldn't scan, a ⭐ helps others find it.

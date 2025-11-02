import React, { useState, useRef, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { SketchPicker } from 'react-color';
import {
  TextField,
  Button,
  Box,
  ThemeProvider,
  createTheme,
  Typography,
} from '@mui/material';
import { FaGithub, FaTwitter, FaLinkedin, FaLink } from 'react-icons/fa';
import { FiDownload, FiUpload } from 'react-icons/fi';
import './App.css';

// Custom hook to get window size
const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};

const theme = createTheme({
  palette: {
    primary: {
      main: '#F8E71C',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#AAAAAA',
    },
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#333333',
            '& fieldset': {
              borderColor: '#555555',
            },
            '&:hover fieldset': {
              borderColor: '#F8E71C',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#F8E71C',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#AAAAAA',
          },
          '& .MuiInputBase-input': {
            color: '#FFFFFF',
          },
        },
      },
    },
  },
});

const Header = () => (
  <header className="header">
    <div className="logo">
      <FaLink className="logo-icon" />
      LinQR
    </div>
  </header>
);

const Footer = () => (
  <footer className="footer">
    <div className="footer-links">
      <a href="https://github.com" target="_blank" rel="noopener noreferrer"><FaGithub /></a>
      <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
      <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
    </div>
    <div>&copy; {new Date().getFullYear()} LinQR. All rights reserved.</div>
  </footer>
);

function App() {
  const [url, setUrl] = useState('https://google.com');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [logoImage, setLogoImage] = useState(null);
  const [qrCodeSize, setQrCodeSize] = useState(256);
  const qrCodeRef = useRef(null);
  const { width } = useWindowSize();

  useEffect(() => {
    const newSize = width < 900 ? Math.min(width - 80, 400) : 256;
    setQrCodeSize(Math.max(128, newSize));
  }, [width]);


  const handleDownload = () => {
    const canvas = qrCodeRef.current.querySelector('canvas');
    if (canvas) {
      const pngUrl = canvas
        .toDataURL('image/png')
        .replace('image/png', 'image/octet-stream');
      let downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = 'qrcode.png';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoImage(reader.result);
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const imageSettings = logoImage ? {
    src: logoImage,
    height: qrCodeSize * 0.2,
    width: qrCodeSize * 0.2,
    excavate: true,
  } : undefined;

  return (
    <ThemeProvider theme={theme}>
      <div className="app">
        <Header />
        <main className="main-content">
          <div className="app-container">
            <div className="customization-panel">
              <Typography variant="h5" component="h1" className="title">
                Customize Your QR Code
              </Typography>
              <Typography className="subtitle">Instantly see your changes on the right.</Typography>

              <TextField
                fullWidth
                label="Enter URL"
                variant="outlined"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                sx={{ mb: 3 }}
              />

              <div className="section-title">Colors</div>
              <div className="color-pickers">
                  <div>
                      <Typography gutterBottom>Foreground</Typography>
                      <SketchPicker color={fgColor} onChangeComplete={(color) => setFgColor(color.hex)} />
                  </div>
                  <div>
                      <Typography gutterBottom>Background</Typography>
                      <SketchPicker color={bgColor} onChangeComplete={(color) => setBgColor(color.hex)} />
                  </div>
              </div>

              <div className="section-title">Logo</div>
                <Button
                    variant="outlined"
                    component="label"
                    startIcon={<FiUpload />}
                    fullWidth
                >
                    Upload Logo
                    <input type="file" hidden onChange={handleLogoUpload} accept="image/*" />
                </Button>

            </div>
            <div className="qr-code-preview">
                <Typography variant="h5" component="h2" className="title">Preview</Typography>
                {url && (
                    <Box ref={qrCodeRef} className="qr-code-container" sx={{backgroundColor: bgColor}}>
                      <QRCodeCanvas value={url} size={qrCodeSize} fgColor={fgColor} bgColor={bgColor} imageSettings={imageSettings} />
                    </Box>
                )}
                <Button
                  variant="contained"
                  onClick={handleDownload}
                  disabled={!url}
                  startIcon={<FiDownload />}
                  sx={{ mt: 2 }}
                >
                  Download QR Code
                </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;

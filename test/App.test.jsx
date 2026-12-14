// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../src/App.jsx';

afterEach(cleanup);

const PNG_1PX =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function logoFile() {
  const bytes = Uint8Array.from(atob(PNG_1PX), (c) => c.charCodeAt(0));
  return new File([bytes], 'logo.png', { type: 'image/png' });
}

describe('LinQR app', () => {
  it('renders a QR code for the default link with no issues', () => {
    render(<App />);
    expect(screen.getAllByTitle('QR code').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /PNG/ })).toBeEnabled();
  });

  it('blocks downloads when the input is empty', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Link or text'), { target: { value: '' } });
    expect(screen.getByText(/Enter a link or some text/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /PNG/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /SVG/ })).toBeDisabled();
  });

  it('warns about low contrast colours', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Code hex value'), { target: { value: '#eeeeee' } });
    expect(screen.getByText(/Low contrast/)).toBeInTheDocument();
  });

  it('locks error correction to High once a logo is added', async () => {
    render(<App />);
    const select = screen.getByLabelText('Error correction level');
    fireEvent.change(select, { target: { value: 'L' } });
    expect(select).toHaveValue('L');

    fireEvent.change(screen.getByTestId('logo-input'), { target: { files: [logoFile()] } });
    await waitFor(() => expect(screen.getByRole('button', { name: /Remove/ })).toBeInTheDocument());
    expect(select).toHaveValue('H');
    expect(select).toBeDisabled();
    expect(screen.getByLabelText(/Logo size/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Remove/ }));
    expect(select).toHaveValue('L');
    expect(select).toBeEnabled();
  });

  it('rejects non-image files', () => {
    render(<App />);
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    fireEvent.change(screen.getByTestId('logo-input'), { target: { files: [file] } });
    expect(screen.getByText(/Please choose an image file/)).toBeInTheDocument();
  });
});

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import EnquiryForm, { cleanMobile, validate } from '../components/EnquiryForm.jsx';
import { LanguageProvider } from '../i18n/LanguageContext.jsx';
import { ToastProvider } from '../lib/toast.jsx';

const ok = { name: 'Lakshmi', mobile: '9876543210', question: '', consent: true };

describe('enquiry validation', () => {
  it('accepts a valid enquiry', () => expect(validate(ok)).toEqual({}));
  it('normalises +91 and leading 0', () => {
    expect(cleanMobile('+91 98765 43210')).toBe('9876543210');
    expect(cleanMobile('09876543210')).toBe('9876543210');
  });
  it('rejects bad mobile numbers', () => {
    expect(validate({ ...ok, mobile: '12345' }).mobile).toBeTruthy();
    expect(validate({ ...ok, mobile: '5876543210' }).mobile).toBeTruthy();
  });
  it('requires consent', () => expect(validate({ ...ok, consent: false }).consent).toBeTruthy());
  it.each([
    ['Aadhaar', 'my aadhaar is 1234 5678 9012'],
    ['PAN', 'PAN ABCDE1234F'],
    ['bank account', 'account 123456789012345'],
  ])('blocks %s numbers in the question', (_, q) => {
    expect(validate({ ...ok, question: q }).question).toBe('form.err.sensitive');
  });
});

describe('enquiry form', () => {
  it('shows errors and does not submit when empty', () => {
    render(<LanguageProvider initial="en"><ToastProvider><EnquiryForm /></ToastProvider></LanguageProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Request a callback' }));
    expect(screen.getByText(/Enter your name/)).toBeInTheDocument();
    expect(screen.getByText(/Tick the box/)).toBeInTheDocument();
  });

  it('falls back to WhatsApp with the details when the server is unreachable', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<LanguageProvider initial="en"><ToastProvider><EnquiryForm /></ToastProvider></LanguageProvider>);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Lakshmi' } });
    fireEvent.change(screen.getByLabelText('Mobile number'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Request a callback' }));
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const url = decodeURIComponent(open.mock.calls[0][0]);
    expect(url).toContain('https://wa.me/916383251692');
    expect(url).toContain('Lakshmi');
    expect(url).toContain('9876543210');
  });
});

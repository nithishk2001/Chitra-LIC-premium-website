import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { DISCLAIMER } from '../config/site.js';
import { STRINGS } from '../i18n/strings.js';
import { LanguageProvider } from '../i18n/LanguageContext.jsx';
import { CatalogueProvider } from '../lib/catalogue.jsx';
import { CompareProvider } from '../lib/compare.jsx';
import { ToastProvider } from '../lib/toast.jsx';

function renderAt(path, lang = 'en') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider initial={lang}>
        <CatalogueProvider><CompareProvider><ToastProvider><App /></ToastProvider></CompareProvider></CatalogueProvider>
      </LanguageProvider>
    </MemoryRouter>,
  );
}

describe('pages', () => {
  it.each(['/', '/about', '/policies', '/categories', '/compare', '/tools', '/faq', '/contact', '/privacy'])('%s renders with one h1 and the disclaimer', (path) => {
    renderAt(path);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByText(DISCLAIMER.en).length).toBeGreaterThan(0);
  });

  it('policy detail shows official identifiers and sources', () => {
    renderAt('/policies/new-jeevan-anand');
    expect(screen.getByRole('heading', { level: 1, name: /New Jeevan Anand/ })).toBeInTheDocument();
    expect(screen.getByText('512N279V03')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Official brochure/ })).toHaveAttribute('href', expect.stringContaining('licindia.in'));
  });

  it('unknown plan shows a helpful not-found page', () => {
    renderAt('/policies/not-a-plan');
    expect(screen.getByText(/couldn’t find that plan/)).toBeInTheDocument();
  });

  it('market-linked plans carry a risk warning', () => {
    renderAt('/policies/siip');
    expect(screen.getByText(/investment risk is borne by the policyholder/)).toBeInTheDocument();
  });

  it('group schemes are labelled as not for individuals', () => {
    renderAt('/policies/group-term-ease-plan');
    expect(screen.getByText(/This is a group scheme/)).toBeInTheDocument();
  });

  it('switches to Tamil', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Tamil' }));
    expect(document.documentElement.lang).toBe('ta');
    expect(screen.getAllByText(STRINGS['cta.talk'].ta).length).toBeGreaterThan(0);
  });

  it('compare adds plans and shows missing values honestly', () => {
    renderAt('/compare');
    const select = screen.getByLabelText('Add a plan');
    fireEvent.change(select, { target: { value: 'new-tech-term' } });
    fireEvent.change(select, { target: { value: 'new-jeevan-anand' } });
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(3);
    expect(within(table).getAllByText('Not available in verified source').length).toBeGreaterThan(0);
  });
});

describe('translations', () => {
  it('every string has English and Tamil text (except intentionally empty English notes)', () => {
    for (const [k, v] of Object.entries(STRINGS)) {
      expect(typeof v.ta, k).toBe('string');
      expect(v.ta.length, k).toBeGreaterThan(0);
      if (k !== 'detail.taNote') expect(v.en.length, k).toBeGreaterThan(0);
    }
  });
});

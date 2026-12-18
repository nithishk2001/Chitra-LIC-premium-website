import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Admin from '../pages/admin/Admin.jsx';

const json = (body, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
const ANALYTICS = {
  enquiries: { total: 3, last_30_days: 2, followups_due: 1, by_status: { new: 2, contacted: 1 }, by_category: { pension: 2 }, by_language: { Tamil: 3 }, by_policy: {} },
  policies: { by_category: { individual: 28 }, by_status: { active: 54 } },
};
const ENQ = { id: 7, created_at: '2026-12-18T10:00:00Z', name: 'Kavitha', mobile: '9876543210', category: 'pension', policy_id: null, language: 'ta', preferred_time: 'evening', question: 'Pension for parents', status: 'new', follow_up_on: null };

function mockApi() {
  globalThis.fetch = vi.fn((url, opts = {}) => {
    if (url.endsWith('/auth/login')) {
      const { password } = JSON.parse(opts.body);
      return password === 'right-Passw0rd' ? json({ access_token: 't', username: 'chitra', role: 'admin' }) : json({ detail: 'Username or password is incorrect.' }, 401);
    }
    if (url.endsWith('/admin/analytics')) return json(ANALYTICS);
    if (url.includes('/admin/enquiries/7')) return json({ ...ENQ, notes: [] });
    if (url.includes('/admin/enquiries')) return json([ENQ]);
    return json({}, 404);
  });
}

describe('admin', () => {
  it('rejects a wrong password with a clear message', async () => {
    mockApi();
    render(<Admin />);
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'chitra' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Username or password is incorrect.');
  });

  it('signs in, shows analytics and opens an enquiry', async () => {
    mockApi();
    render(<Admin />);
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'chitra' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'right-Passw0rd' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Follow-ups due')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Users' })).toBeInTheDocument();
    expect(globalThis.fetch.mock.calls.find(([u]) => u.endsWith('/admin/analytics'))[1].headers.Authorization).toBe('Bearer t');
    fireEvent.click(screen.getByRole('tab', { name: 'Enquiries' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Kavitha' }));
    expect(await screen.findByText('Pension for parents')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete enquiry permanently' })).toBeInTheDocument();
  });
});

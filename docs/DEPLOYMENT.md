# Deployment

Nothing has been deployed. Follow these steps only when Chitra decides to go live.

## Before going live

- [ ] Chitra confirms phone, email, office address, branch and (if she wants it shown) years of experience in
      `frontend/src/config/site.js`.
- [ ] Choose the domain. Set it as `VITE_SITE_URL` when building, and replace `https://www.example.com/` in
      `frontend/index.html` (canonical and Open Graph tags).
- [ ] Re-check the 11 "status requires verification" products (docs/POLICY-VERIFICATION.md).
- [ ] Check that LIC's rules for agents' websites and advertisements are met (for example, any approval LIC or the
      branch requires for an agent's online presence). This site carries the solicitation notice and says it is not an
      official LIC website, but approval requirements must be confirmed with LIC.
- [ ] Run both test suites.

## Option A: static site only (simplest, free hosting works)

The site works without the backend: the catalogue is built in, and the callback form opens WhatsApp with the details
filled in. There is no admin area in this mode.

```bash
cd frontend
set VITE_SITE_URL=https://your-domain.in      # macOS/Linux: export VITE_SITE_URL=...
set VITE_API_BASE=                            # empty: no backend
npm run build
```

Upload `frontend/dist/` to any static host. The host must send every unknown path to `index.html` (single-page app):
`public/_redirects` already does this on Netlify; on Vercel add a rewrite to `/index.html`; on Nginx use
`try_files $uri /index.html;`.

## Option B: site plus backend (enquiries stored, admin area)

1. **Server**: a small Linux VPS with Python 3.12 and Nginx, or a platform that runs Python web apps.
2. **Database**: PostgreSQL recommended. `pip install "psycopg[binary]"` and set
   `DATABASE_URL=postgresql+psycopg://user:password@host:5432/chitra`. SQLite also works for a single small server.
3. **Environment** (`backend/.env`, never committed):
   - `APP_ENV=production` (turns off the API docs pages and makes `SECRET_KEY` mandatory)
   - `SECRET_KEY` = output of `python -c "import secrets; print(secrets.token_urlsafe(48))"`
   - `ALLOWED_ORIGINS=https://your-domain.in`
   - `TRUST_PROXY=true` only if Nginx sets `X-Forwarded-For`
4. **Set up**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python -m alembic upgrade head
   python -m app.seed
   python -m app.cli create-admin chitra
   ```
5. **Run** with a process manager, bound to localhost:
   `uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1`
   Use one worker: the rate limiter is in memory. For more workers, add rate limiting in Nginx (`limit_req`).
6. **Frontend**: build with `VITE_SITE_URL` set and `VITE_API_BASE=/api`, serve `frontend/dist/` from Nginx, and proxy
   `/api/` to `127.0.0.1:8000`.
7. **HTTPS**: required (admin passwords and customer phone numbers travel over it). Use Let's Encrypt.
8. **Headers**: add in Nginx `Strict-Transport-Security` and a Content-Security-Policy, for example
   `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'`
   (`'unsafe-inline'` for scripts is needed only for the JSON-LD block; remove it if you move that to a file).
9. **Backups**: back up the database daily. It contains customers' names and phone numbers: keep backups private and
   delete old ones.

## After going live

- Submit `https://your-domain.in/sitemap.xml` in Google Search Console.
- Create a Google Business Profile for Chitra (address required) so local searches find her.
- Review enquiries weekly; delete ones no longer needed (admin, Enquiries, "Delete enquiry permanently").
- Re-verify the catalogue every quarter.

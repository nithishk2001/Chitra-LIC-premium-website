# Chitra M, LIC Advisor: website and admin

A bilingual (Tamil and English) website for Chitra M, LIC agent in Tiruchirappalli (agent code 04809665), with a
catalogue of LIC products built from licindia.in, comparison and planning tools, a callback form, and an admin area
for enquiries, follow-ups, policy records and site text.

**Nothing has been deployed or published.** See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) when you're ready.

## What's in the folder

| Folder | What it is |
|---|---|
| `frontend/` | React 19 + Vite 6 + Tailwind 3 site. Works on its own as a static site. |
| `backend/` | FastAPI + SQLAlchemy + Alembic API: enquiries, admin login, policy edits, site text, analytics. |
| `catalogue/` | LIC product data: curated records, official source snapshot, build script, audit. |
| `docs/` | Deployment, policy verification report, test report, final report. |

## Run it on your computer

You need Node.js 20+ and Python 3.12+.

**1. Website only (no admin, enquiries open in WhatsApp):**

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

**2. With the backend (enquiries saved, admin area works):**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # macOS/Linux: cp; then set SECRET_KEY in .env
python -m alembic upgrade head    # create the database tables
python -m app.seed                # load the LIC catalogue (301 records)
python -m app.cli create-admin chitra   # asks for a password (12+ chars, letters and numbers)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Then start the frontend as in step 1. The dev server forwards `/api` to the backend.
Sign in at http://localhost:5173/admin.

## Common tasks

| Task | Command |
|---|---|
| Frontend tests | `cd frontend && npm test` |
| Backend tests | `cd backend && python -m pytest` |
| Production build | `cd frontend && npm run build` (output in `frontend/dist/`) |
| Rebuild the catalogue after editing `catalogue/products/*.json` | `node catalogue/build.mjs`, then `python -m app.seed` in `backend/` |
| Add or reset an admin user | `python -m app.cli create-admin <name> --role admin|editor|viewer` |

Seeding never overwrites a policy that has been edited in the admin area.

## Details to confirm with Chitra

These are left empty on purpose and are hidden on the site until filled in `frontend/src/config/site.js`:

- Years of experience (`yearsOfExperience`). The old site said 14 years; that was not verified, so it was removed.
- Office address (`officeAddress`) and LIC branch (`branch`).
- The public website address (`VITE_SITE_URL`, used for canonical links and the sitemap).

Phone (+91 63832 51692) and email were taken from the previous website; please confirm they are still current.

## Where to read more

- [docs/FINAL-REPORT.md](docs/FINAL-REPORT.md): what was built, all counts, limitations.
- [docs/POLICY-VERIFICATION.md](docs/POLICY-VERIFICATION.md): how the catalogue was researched and what still needs checking.
- [catalogue/AUDIT.md](catalogue/AUDIT.md): line-by-line audit of the 40 plans on the previous website.
- [docs/TEST-REPORT.md](docs/TEST-REPORT.md): what was tested and the results.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): how to put it online, when you decide to.

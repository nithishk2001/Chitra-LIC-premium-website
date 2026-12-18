# Test report

Run on 18 December 2026, Windows 11, Node 20+, Python 3.12.10.

## Results

| Suite | Command | Result |
|---|---|---|
| Frontend unit and page tests (Vitest, jsdom) | `cd frontend && npm test` | **45 passed, 0 failed** |
| Backend API tests (pytest, real Alembic migration on a throwaway SQLite database) | `cd backend && python -m pytest` | **22 passed, 0 failed** |
| Production build | `cd frontend && npm run build` | Passed (sitemap with 73 URLs; JS 43 kB + 84 kB vendor + 33 kB catalogue, gzipped) |
| End-to-end, local only | backend on 127.0.0.1:8000, built site on 127.0.0.1:4173 | Passed (see below) |

## What the tests cover

**Catalogue integrity**: unique ids; UIN format; version matches UIN; withdrawn plans never marked available and only
under "existing policy help"; riders and group schemes kept in their own categories; market-linked plans flagged;
every current product links to licindia.in; no empty eligibility fields (unknowns say "Please confirm with LIC.").
The market-linked check caught a real bug during development (withdrawn ULIPs were not flagged on the site); fixed.

**Filtering and search**: withdrawn hidden unless asked; search by plan number and UIN; goal filters never return
group schemes; health category returns only current products.

**Calculators**: Amritbaal and Money Back figures against the brochure rates; plans without documented rules are
refused; rider rates; retirement maths in a zero-inflation case that can be checked by hand.

**Enquiry form**: validation, +91/0 prefixes, consent, blocking Aadhaar/PAN/account numbers, WhatsApp fallback when
the server is unreachable.

**Pages**: each public page renders one h1 and the disclaimer; policy detail shows UIN and official links; not-found
page; ULIP risk warning; group scheme notice; Tamil switch; comparison table with honest "Not available in verified
source" cells; every UI string has Tamil text.

**Admin UI**: wrong password message; sign-in, analytics, enquiry detail, role-dependent controls.

**Backend**: catalogue served matches the file (301 records, 64 current); enquiry validation and normalisation;
sensitive numbers refused and not echoed back; unknown fields refused; honeypot stores nothing; rate limiting (429);
security headers; 64 KB body limit; scrypt hashing (salted); every admin route needs a token; forged token refused;
account lockout after 5 failures; role checks (viewer/editor/admin); enquiry status, follow-up date, notes, delete
(admin only); CSV export escapes spreadsheet formulas; policy edits whitelist fields, refuse non-licindia.in document
links and unknown statuses, and refuse "withdrawn archive but active"; admin edits survive reseeding; site-text
overrides; user creation with password rules; deactivated users can't sign in; analytics; times returned in UTC.

**End-to-end check (localhost only)**: migrated and seeded a scratch database, created a test admin, served the API
and the built site; through the site's `/api` proxy: health, 64 current policies, enquiry submitted, admin login,
enquiry visible in the admin list, analytics correct. A timezone bug (times shown 5½ hours off) was found here and
fixed. The scratch database and servers were removed/stopped afterwards.

**Visual review**: headless Chrome screenshots of home (desktop, 390 px mobile, Tamil), policy list, policy detail,
tools and about pages. Found and fixed: Tamil navigation wrapping, Tamil hero heading too narrow, rupee amounts
wrapping.

## Not tested

- Real browsers on real phones, and screen readers (structure, labels, focus styles and reduced motion are in place,
  but a manual pass with NVDA/TalkBack is recommended).
- PostgreSQL (the code is database-agnostic and Alembic runs on it, but tests used SQLite; PostgreSQL isn't installed here).
- Load testing, and the rate limiter across several server processes (it is per process; see DEPLOYMENT.md).
- Whether every licindia.in document link stays valid; LIC changes document URLs when brochures are revised.

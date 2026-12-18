# Final report: Chitra M, LIC advisor website

Completed 18 December 2026. **Not deployed or published.**

## Catalogue counts (checked against licindia.in, 18 December 2026)

| Item | Count |
|---|---|
| Active individual life plans | 28 |
| Active micro insurance plans | 2 |
| Pension plans | 6 (5 active, 1 needs verification) |
| ULIPs | 4 (3 active, 1 needs verification); 5 market-linked products in total including New Pension Plus |
| Health | 0 standalone plans listed active by LIC; 3 health-related products shown (2 critical illness riders, 1 group medical plan) |
| Riders | 7 (4 active, 3 need verification) |
| Group schemes | 16 (11 active, 5 need verification) |
| GIFT City products | 1 (needs verification) |
| **Current products total** | **64** (53 active, 11 awaiting verification) |
| Withdrawn plans (archive, for existing policyholders) | 237 (225 individual, 12 group) |
| Records in database | 301 |
| Previous site entries audited | 40 (all plan numbers matched LIC) |
| Previous entries corrected | 8 |
| Products added beyond the previous site | 24 current products, plus the 237-plan withdrawn archive |
| Products awaiting verification | 11 (listed in POLICY-VERIFICATION.md) |

## Pages

Public: Home, About, Explore policies (search and filters), 301 policy detail pages, Categories, Compare, Planning
tools, FAQs, Contact, Privacy, Not found. Admin: sign in, Overview, Enquiries, Policies, Site text, Users.
Every page is available in Tamil and English.

## Features

- Catalogue from official documents: plan number, UIN, version, brochure date, eligibility, benefits (guaranteed and
  not guaranteed shown separately), loan, surrender, exclusions, riders, links to brochure, policy document and CIS.
- Status badges: Active, Status requires verification, Withdrawn. Withdrawn plans never appear as buyable; riders and
  group schemes are labelled as such; ULIPs carry a market-risk warning.
- Search by name, plan number or UIN; filters for category, type, status and goal; shareable filter links.
- Goal-based navigation for the 7 goals in the brief.
- Comparison of up to 4 plans; missing facts say "Not available in verified source".
- Planning tools: premium enquiry (no invented rates), guaranteed benefit explorer for 4 plans with documented
  rates, retirement explorer with every assumption visible, accident rider premium from printed rates.
- WhatsApp links with prefilled English or Tamil messages for general, policy, comparison, existing-policy and
  callback cases; floating WhatsApp button.
- Callback form: name, mobile, interest, language, time, optional question, consent, privacy note. Blocks
  Aadhaar, PAN and account numbers. Falls back to WhatsApp when there is no server.
- Admin CRM: secure sign-in, roles (viewer, editor, admin), enquiry list with search and filters, status,
  follow-up dates, notes, CSV export, deletion on request, policy editing (status, details, brochure links), Tamil and
  English site text editing, user management, analytics, audit log.
- SEO: page titles and descriptions, canonical links, Open Graph image, sitemap, robots.txt, structured data
  (InsuranceAgency, Product, FAQPage), readable URLs such as /policies/new-jeevan-anand.
- Accessibility: skip link, landmarks, labelled form fields with error messages, keyboard focus styles, reduced
  motion respected, Tamil line height and font.
- Design: navy and champagne gold, DM Serif Display and Manrope with Noto Sans Tamil; Chitra's real portrait framed
  by a gold kolam drawn once on page load.

## Tests

Frontend 45 passed, 0 failed. Backend 22 passed, 0 failed. Production build passes. Details in TEST-REPORT.md.

## Known limitations

- **Premiums are not calculated.** LIC doesn't publish complete premium tables; the site asks for an enquiry instead.
- **11 products need status verification** with LIC (same UIN on both the current and withdrawn lists, or no details published).
- **Tamil**: interface text, summaries and FAQs are in Tamil; detailed technical fields (eligibility, benefit wording)
  stay in English as in LIC's documents, and the Tamil page says so. A native Tamil reviewer should proofread.
- **Photography**: only Chitra's one real portrait is used. No stock family photos were added because no licensed
  images were available; add real, licensed photos later if wanted.
- **Unconfirmed details**: years of experience, office address, branch and the site address are blank placeholders.
- The rate limiter is per server process; PostgreSQL and real devices/screen readers were not tested here.
- licindia.in document links change when LIC revises brochures; re-check quarterly.

## How to run and deploy

Setup: [README.md](../README.md). Deployment steps and a pre-launch checklist: [DEPLOYMENT.md](DEPLOYMENT.md).

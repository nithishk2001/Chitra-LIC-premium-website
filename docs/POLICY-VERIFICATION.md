# Policy verification report

Checked against licindia.in on **18 December 2026**.

## Method

1. Downloaded every LIC product category page (Insurance Plans by category, Pension, Unit Linked, Micro Insurance,
   Riders, Group/P&GS schemes, GIFT City) and the two withdrawn-products pages. The parsed tables are saved in
   `catalogue/official-listing-snapshot-2026-12-18.json`.
2. Opened each current product's page on licindia.in and recorded every document link (brochure, policy document,
   CIS) with its date: `catalogue/documents-index.json`, `catalogue/sources.json`.
3. Read the latest sales brochure and customer information sheet (CIS) for each product and wrote the record in
   `catalogue/products/*.json`: plan number, UIN, eligibility, benefits, loan, surrender, exclusions.
4. Riders listed on each plan page were taken from rider UINs found in that plan's brochure or CIS
   (`catalogue/riders-by-source.json`), not from memory.
5. `catalogue/build.mjs` merges everything, derives the version from the UIN, takes the brochure "effective from" date
   from the document label, and flags any product whose exact UIN also appears on LIC's withdrawn list.

Rules followed: nothing is invented. Where an official document doesn't state a field, the site shows
**"Please confirm with LIC."** (or "Not available in verified source" in the comparison table). No premium rates are
shown except two flat rider rates that are printed in the rider brochures.

## Coverage

| Category | Records | Active | Status requires verification |
|---|---|---|---|
| Individual life plans (term, endowment, money-back, whole life, loan protection) | 28 | 28 | 0 |
| Pension and annuity | 6 | 5 | 1 |
| Unit linked (ULIP) | 4 | 3 | 1 |
| Micro insurance | 2 | 2 | 0 |
| Riders | 7 | 4 | 3 |
| Group schemes | 16 | 11 | 5 |
| GIFT City (IFSC) | 1 | 0 | 1 |
| **Current total** | **64** | **53** | **11** |
| Withdrawn archive (225 individual, 12 group) | 237 | n/a | n/a |

Health: LIC's website listed **no standalone individual health plan** as active on the check date. Cancer Cover and
Arogya Rakshak appear on the withdrawn list (FY 2024-25). The site's "Health cover" category therefore shows only the
two critical illness riders and the Group Post Retirement Medical Benefit plan, and says so on the page.

Market-linked products (5): New Pension Plus, Index Plus, Nivesh Plus, SIIP, Protection Plus. Each carries a
market-risk warning. 28 withdrawn unit-linked plans are also flagged.

Coverage claim: this is every product listed on the licindia.in category pages above on the check date. LIC also
sells through bancassurance and other channels whose product lists were not separately checked, and LIC can launch
or withdraw a plan at any time.

## Products whose status needs verification (11)

Each is shown on the site with the badge "Status requires verification" and an explanation.

| Product | UIN | Why |
|---|---|---|
| LIC's New Pension Plus | 512L347V01 | Same UIN is on LIC's current product page and on the withdrawn list |
| LIC's Index Plus | 512L354V01 | Same as above |
| Accident Benefit Rider | 512B203V03 | Same as above |
| Accidental Death and Disability Benefit Rider | 512B209V02 | Same as above |
| Linked Accidental Death Benefit Rider | 512A211V02 | Same as above |
| One Year Renewable Group Micro Term Assurance | 512N335V01 | Same as above |
| New Group Superannuation Cash Accumulation | 512N274V03 | Same as above |
| Group Post Retirement Medical Benefit | 512N352V01 | Same as above |
| Group Accident Benefit Rider | 512B213V01 | Same as above |
| PMJJBY | 512G300V01 | Government scheme administered through banks; product page gives no plan details |
| Wealth Builder Plus (GIFT City) | IIOLIC001V01202526 | IFSC product; eligibility restricted; details not confirmed |

Action: ask LIC's branch office or check the product pages again, then update the status in the admin area
(Policies tab) and set "Last verified".

## Previous website

The old site listed 40 plans (the brief said 39). All 40 plan numbers match LIC's official listing.
8 entries were corrected (5 recategorised to match LIC's own grouping, 2 flagged for status, 1 placeholder
description replaced). 24 current products were added that the old site did not have. Full table:
[catalogue/AUDIT.md](../catalogue/AUDIT.md).

## Keeping it current

LIC revises brochures and withdraws plans regularly. Re-check at least every quarter:

1. Compare LIC's category pages and withdrawn pages with `catalogue/official-listing-snapshot-*.json`.
2. Update the affected `catalogue/products/*.json` records, set `VERIFIED_ON` in `catalogue/build.mjs`, run
   `node catalogue/build.mjs`, then `python -m app.seed`.
3. Or, for a single change, edit the policy in the admin area. Admin edits are kept when the catalogue is reseeded.

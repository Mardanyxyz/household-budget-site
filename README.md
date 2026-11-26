# DompetKeluarga — Household Budget Site

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Mardanyxyz/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A household budget site for the Santoso family in South Jakarta — built for the
[make.fun bounty "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457).

It runs entirely offline from static files: open `app/index.html` in a desktop
browser or on a phone. No network requests, no build step, no framework.

## What it does

- **Dashboard** — income vs spending, money left to save, spending donut by
  category, 3-month trend, latest transactions, unpaid bills.
- **Transactions** — search, filter by category, add / edit / delete; totals
  update immediately. Switch months (September–November 2026) from the top bar.
- **Budgets** — per-category monthly limits with spent-vs-budget bars and
  over-budget warnings; every budget amount is editable.
- **Savings goals** — Dana Darurat, Yogyakarta holiday, house down payment,
  and a laptop for Raka, each with a progress bar and a working top-up form.
- **Bills** — recurring monthly bills with due dates and a mark-paid toggle.
- **Reports** — 3-month income/spending charts, biggest categories, and
  concrete saving tips for next month.

All figures are realistic Indonesian household numbers in rupiah
(monthly income about Rp 15.5 million: salary + freelance design work).

## Run it

```sh
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `app/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`
library. Screenshots in `screenshots/` are real renders of the site's own
code in headless Chrome; the first by name is the cover and one is a phone
view (390 × 844).

## License

MIT — see `LICENSE`.

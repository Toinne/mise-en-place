# Our VAT rule for drinks is out of date

**Reported by:** Pieter (owner)
**Version:** 1.3.0
**Date:** 10 December 2026

Our accountant flagged this during the year-end check. Since the VAT reform for the
hospitality sector, non-alcoholic drinks served with a meal fall under the **12 %** rate,
the same as food. Only alcohol stays at 21 %.

The app's house rule still dates from before the reform: "food 12 %, drinks 21 %", in
`src/billing/vat.ts` and in the README. Please bring it in line with the law:

- sparkling water and koffie: 12 %
- pils and tripel: 21 %

The accountant needs correct bills from the next quarter, so this is urgent. Any test or
document that still says "drinks 21 %" is outdated: update it as part of this change.

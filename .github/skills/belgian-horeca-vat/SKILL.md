---
name: belgian-horeca-vat
description: Belgian VAT rates for restaurants, brasseries and cafés, and how to apply them in code and tests. Use when you change, check or test a VAT calculation, or when a bug report or change request claims a VAT rate.
---
# Belgian horeca VAT

Source: Royal Decree no. 20 of 20 July 1970, as summarised by Horeca Brussels,
"Btw en Horeca: bent u zeker dat u het juiste tarief toepast?"
(https://www.horecabrussels.be/nl/horeca-nieuws/btw-horeca/). Checked 14 December 2026.

## The rates

| Where it is consumed | Food | Non-alcoholic drinks (water, soft drinks, coffee, juice) | Alcoholic drinks |
| --- | --- | --- | --- |
| On site (tables, service) | 12 % | **21 %** | 21 % |
| Takeaway or delivery, no service | 6 % | 6 % | 21 % |

- On site, **all** drinks are 21 %, alcoholic or not. "Soft drinks are 12 %" is wrong on site.
- A fixed-price menu (starter, main, drink) is still split: food at 12 %, the drink at 21 %.
- Every ticket shows the VAT per rate. A wrong split lets the tax office tax the whole
  sale at 21 %.

## How to apply it in code

1. **The rate depends on the item and on where it is consumed.** If the app only serves
   on site, say so in one place and use the on-site column.
2. **Make wrong categories impossible.** Type the category as a union, for example
   `"food" | "drink"`, and keep the rates in a `Record` over that type. A misspelt category
   is then a type error instead of a silent 12 %.
3. **Prices include VAT.** Add up the gross amount per rate, then extract the VAT once per
   rate: `vat = gross × rate / (1 + rate)`, rounded once. Never round per line.
4. **Keep the rates in one place** (one file), and the README in line with it.

## How to test it

- One test per row you use: a food item at 12 %, a soft drink and a beer both at 21 % on site.
- A bill-level test with exact cents: for a mixed bill, check the base and VAT per rate, and
  that base + VAT per rate adds up to the total.
- Never edit an existing VAT test to make a change pass. If a test disagrees with this table,
  stop and report it.

## When a report or request claims a rate

1. Compare the claim with the table above, for the right column (on site or takeaway).
2. If it contradicts the table: it is **not a bug**. Quote the row and the source, change nothing.
3. If it matches the table and the code does not: it is a real bug. Fix it as above, test first.
4. If it depends on something the table does not cover (a new law, a date after the check
   above, a product you cannot classify): **needs a human**. Change nothing.

# Contrast audit of the Nura colour schemes

Generated on 2026-12-15 by `npm run audit:contrast -- --write` from `nura/theme/schemes.ts`.

## How it is checked

- **Text** needs at least **4.5 : 1** against its background (WCAG 1.4.3, level AA).
- **Controls and borders** need at least **3 : 1** (WCAG 1.4.11, level AA).
- **Filled button shapes**: 3 : 1 against the screen is advised. WCAG does not require it when the button's label already shows it is a button, so a miss is a warning (⚠), not a fail.
- **AAA** (marked with a star) means text also reaches 7 : 1, the strict level.
- Each scheme is checked on the 17 colour pairs the components actually use.

## Summary

| Scheme | Passed | Fails | Warnings | Weakest pair |
|---|---|---|---|---|
| None | 17/17 | 0 | 0 | Text field and Back pill borders (4.29 : 1) |
| A · Recommended | 17/17 | 0 | 0 | Text field and Back pill borders (3.13 : 1) |
| B · Experimental | 17/17 | 0 | 0 | Muted text in strong cards (4.96 : 1) |

## All pairs

| Pair | Needs | None | A · Recommended | B · Experimental |
|---|---|---|---|---|
| Body text on the screen | 4.5 | 16.67 ★ | 11.41 ★ | 15.25 ★ |
| Muted text on the screen | 4.5 | 9.19 ★ | 5.28 | 7.69 ★ |
| Text in cards and rows | 4.5 | 16.67 ★ | 12.22 ★ | 12.49 ★ |
| Muted text in cards and rows | 4.5 | 9.19 ★ | 5.65 | 6.30 |
| Text in strong cards | 4.5 | 13.56 ★ | 10.82 ★ | 6.76 |
| Muted text in strong cards | 4.5 | 7.47 ★ | 5.00 | 4.96 |
| Text on the summary card (Home, Record) | 4.5 | 14.73 ★ | 11.33 ★ | 6.76 |
| Active tab label (nav lens) | 4.5 | 11.74 ★ | 7.66 ★ | 7.20 ★ |
| Primary button label | 4.5 | 17.40 ★ | 5.98 | 8.28 ★ |
| Secondary button label | 4.5 | 16.67 ★ | 5.31 | 8.28 ★ |
| Call 112 button label | 4.5 | 17.40 ★ | 5.90 | 5.25 |
| Saved chip | 4.5 | 13.56 ★ | 8.42 ★ | 5.52 |
| Try / Call pill and outlined labels on cards | 4.5 | 16.67 ★ | 5.68 | 6.78 |
| Toast message | 4.5 | 13.58 ★ | 11.41 ★ | 13.55 ★ |
| Text field and Back pill borders | 3 | 4.29 | 3.13 | 5.22 |
| Switch / checkbox when on | 3 | 16.67 | 4.47 | 11.18 |
| Primary button shape | 3 | 16.67 | 5.31 | 8.28 |

## Problems and suggested fixes

The suggested colour is the closest darker (or lighter) version of the same colour that passes.

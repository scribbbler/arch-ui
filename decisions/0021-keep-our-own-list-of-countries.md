# Keep our own list of countries and dial codes

**Date:** 2026-12-26
**Status:** Proposed
**Deciders:** Project owner (to review)

---

## Context and Problem Statement

The country button in PhoneInput did nothing, and the component knew ten dial codes. It now opens a menu with every country. Where do the names and codes come from?

---

## Considered Options

- A plain data file in the component
- A package such as `libphonenumber-js`
- A prop, so that each app brings its own list

---

## Decision Outcome

**Chosen: a plain data file, `packages/components/src/PhoneInput/countries.ts`.** It has a two-letter code, an English name and a dial code for each country, and nothing else.

- **Codes:** ISO 3166-1. Kosovo is added as XK, which is what most systems use.
- **Dial codes:** the country codes of ITU-T E.164. An area code is part of the number, so every place in the North American plan has +1.
- **Left out:** AQ, BV, HM, TF and UM. Nobody lives there for good, or they have no dial code of their own. GS and PN are out too: many sites give them +500 and +64, but the ITU list names only the Falkland Islands and New Zealand for those codes.
- **Checked on 2026-12-26** against the region list of Google's libphonenumber (all 243 match) and the ISO code list on Wikipedia. We copied no data from either.

### Positive Consequences
- No new dependency, and about 8 kB before compression
- `COUNTRY_DIAL_CODES` keeps working, with more countries

### Negative Consequences
- We must update the file when a country or a code changes, which is rare
- Names are in English only
- The field doesn't check whether a number is valid

---

## Pros and Cons of the Options

### A plain data file
- Pro: small and easy to read
- Con: ours to keep up to date

### A package
- Pro: also checks and formats numbers
- Con: a large dependency for a list
- Verdict: ruled out. An app that needs number checks can add it

### A prop
- Pro: each app decides
- Con: the button would still do nothing by default
- Verdict: ruled out for now. It can be added later without a breaking change

---

## Revisit Conditions

- An app needs country names in another language, or only some of the countries
- The field must check or format numbers

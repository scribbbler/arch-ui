---
"@superuikit/components": minor
---

`PhoneInput`: the country button opens a list of 243 countries and territories. People can search it by name, by a short name such as UK, or by dial code, and use it with the keyboard. The number stays when the country changes.

- `value` and `country` are now optional: without them the field keeps its own. `defaultValue` and `defaultCountry` say what it starts with. A field without `value` used to stay empty while someone typed. Going back to `undefined` still clears it.
- `labels` sets the text in the menu.
- `COUNTRY_DIAL_CODES` has every country in the list, not ten.

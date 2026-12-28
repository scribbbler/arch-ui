---
"@superuikit/tokens": minor
"@superuikit/components": minor
"@superuikit/mcp-server": minor
---

**Breaking:** every size has one of seven names, in every component and token: `xxsmall`, `xsmall`, `small`, `medium`, `large`, `xlarge`, `xxlarge`. Every size stays the same in pixels. The old names don't work anymore.

| Component | Old | New |
|---|---|---|
| `Button`, `ButtonGroup` | `micro`, `mini`, `compact`, `default`, `large`, `xlarge` | `xxsmall`, `xsmall`, `small`, `medium`, `large`, `xlarge` |
| `FloatingButton` | `mini`, `compact`, `default`, `large`, `xlarge` | `xsmall`, `small`, `medium`, `large`, `xlarge` |
| `ButtonTimed`, `MenuButton`, `SegmentedControl`, `Stepper`, `Pagination`, `Combobox`, `CountryPicker`, `PhoneInput`, `PinCode`, `PaymentCard`, `PaymentCardCode`, `PaymentCardExpiry` | `mini`, `compact`, `default`, `large` | `xsmall`, `small`, `medium`, `large` |
| `Datepicker`, `DateRangePicker`, `Timepicker`, `TimezonePicker`, `DurationPicker` | `compact`, `default`, `large` | `small`, `medium`, `large` |
| `cellSize` of `Calendar`, `RangeCalendar`, `Datepicker` and `DateRangePicker` | `compact`, `default` | `small`, `medium` |
| `TableSemantic` | `compact`, `default`, `spacious` | `small`, `medium`, `large` |
| `Input`, `SearchField`, `Select`, `Textarea`, `Spinner`, `Icon`, `Toggle`, `Rating`, `Badge`, `ProgressBar`, `PageControl`, `Table`, `TableGrid`, `DataTable`, `Modal`, `LocationDot`, `MapLabel`, `MapMarker` | `xxs`, `xs`, `sm`, `md`, `lg`, `xl` | `xxsmall`, `xsmall`, `small`, `medium`, `large`, `xlarge` |
| `Code` | `code-md` (14px), `code-sm` (12px) | `small` (14px), `xsmall` (12px) |
| `Accordion` | `size="compact"`, `AccordionSize` | `density="compact"`, `AccordionDensity` |
| `columns` of `Grid` | `sm`, `md`, `lg`, `xl` | `small`, `large`, `xlarge`, `xxlarge`: the same screens as before |

Class names follow the props, so `superui-button--compact` is `superui-button--small`.

| Tokens | Old | New |
|---|---|---|
| `radius-*`, `shadow-*`, `spacing-component-*`, `spacing-inline-*` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl` | `xsmall`, `small`, `medium`, `large`, `xlarge`, `xxlarge` |
| `typography-scale-code-*` | `code-md`, `code-sm` | `code-small`, `code-xsmall` |
| `map-marker-size-*`, 48, 36, 24, 12 and 8px | `small`, `xsmall`, `xxsmall`, `dot`, `dot-small` | `large`, `medium`, `small`, `xsmall`, `xxsmall` |

Be careful with two of them. `md` of `Code` is `small` now, not `medium`. And three names of the map marker stay but mean another size: `map-marker-size-small` was 48px and is 24px now.

---
"@superuikit/icons": minor
"@superuikit/components": minor
---

**Breaking:** use Google's Material Symbols as the default icons. Existing icons look different.

- `@superuikit/icons` now has more than 3,900 icons. Each takes a `filled` prop and is outlined by default. Icons that used to be solid, such as `HomeIcon` and `StarIcon`, need `filled` to stay solid.
- Earlier names still work but are deprecated. Google uses 17 of them for a different drawing, so replace these:

  | Earlier name | Use instead |
  |---|---|
  | `ArrowLeftIcon`, `ArrowRightIcon` | `ArrowBackIcon`, `ArrowForwardIcon` |
  | `ArrowTopLeftIcon`, `ArrowTopRightIcon` | `NorthWestIcon`, `NorthEastIcon` |
  | `CameraIcon` | `PhotoCameraIcon` |
  | `EmoticonIcon` | `SentimentVerySatisfiedIcon` |
  | `FilterIcon` | `FilterAltIcon` |
  | `PinIcon` | `KeepIcon` |
  | `PowerIcon`, `PowerOffIcon` | `PowerSettingsNewIcon` |
  | `ResizeIcon` | `OpenInFullIcon` |
  | `SdIcon` | `SdCardIcon` |
  | `TableLargeIcon` | `GridOnIcon` |
  | `TagIcon` | `SellIcon` |
  | `VolumeMuteIcon` | `VolumeOffIcon` |
  | `WaterIcon` | `WaterDropIcon` |
  | `WebIcon` | `LanguageIcon` |

- Some earlier names have no close match in Google's set. They show the nearest one:

  | Earlier name | Now shows |
  |---|---|
  | `SortAscendingIcon`, `SortDescendingIcon` | An up arrow and a down arrow, as in `DataTable`, without the lines |
  | `OctagonIcon`, `OctagonOutlineIcon` | A hexagon |
  | `HammerIcon` | A crossed hammer and screwdriver |
  | `TelescopeIcon` | A planet |
  | `TestTubeIcon` | A flask |
  | `CrosshairsIcon` | A dot with four short lines |
  | `DockWindowIcon` | A window with a side panel |
  | `BulkheadLightIcon` | A wall lamp |
  | `SaleIcon` | A price tag |
  | `CircleSmallIcon`, `CircleMediumIcon` | One larger circle for both |

- Icons can be imported one at a time, for example `@superuikit/icons/HomeIcon`.
- Components draw their built-in icons from `@superuikit/icons`, which is now a dependency of `@superuikit/components`.

# Changelog

> What changed in each version and what to change when upgrading.

Each version has a tag of the same name in the repository (for example `v0.3.0`); the version is in `nsh.json`. NSH caches modules by version, so upgrade by tag. During 0.x, breaking changes to stable APIs go into minor versions; experimental and internal exports may change at any time, see `exports.json`.

## 0.3.0 (2026-12-17)

Verified on NSH 0.10.0; also works on 0.9.

### Changes required when upgrading

- `DropdownMenu`'s `alignToValue` is renamed `selectLike`. Behavior is unchanged and the old name has no alias.
- The `ChatTimeDivider` export (`nacre/chat`) is removed. Use `ChatSystemLine`: a centered system line used for recall notices and system text messages, which can be located, matched by search and right-clicked.
- The `TOUCH_CELL` export is removed. Use `touchCell()` together with `touchSeparator()`.
- From NSH 0.10, `computed((previous) => …)` without a parameter type is inferred as load info and fails type checking (NSH #6341 fixes it after 0.10.0). The library now writes `(previous: T | undefined) => …`; apps with the same pattern need the same change.

### Renamed, old names still work

Display modes no longer use booleans. The old props are deprecated; when both are given, the new one wins:

| Component | Old | New |
|---|---|---|
| `Tabs` (rail) | `compact` | `size: 'default' \| 'sm'` |
| `ToolbarButton` | `compact` | `display: 'labeled' \| 'icon'` |
| `Pager` (also through `QueryTable`'s `pager`) | `compact` | `variant: 'default' \| 'minimal'` |
| `PaneHeader` back button | `back.compact` | `back.variant: 'labeled' \| 'icon'` |
| `RadioRow` | `inline` | `variant: 'default' \| 'inline'` |
| `Alert` | `inline` | `variant: 'default' \| 'inline'` |

### Added

- stable: `PanelLoading`, the shared loading and empty state for panels.
- experimental: `FormGroup` / `FormRow` (grouped settings cards), `LanguagePicker`, `RecordDisclosure`, `DisclosureContent`, `SeparatedText` / `SeparatorDot` (inline text separated by dots), `SwipeRow` (swipe actions on touch), `ChatSystemLine`, `bubbleRadii`, `textParts` / `joinText`, `touchContentInset` / `touchPageValue` / `touchTextStyle` / `TOUCH_PAGE_TOKENS`.
- `QueryTable` adds `headerAccessory`: placed over the right end of the header row without taking column width, for a column settings button.
- `Tabs` adds `bar="pane"`: the tab bar matches the pane header height (48).
- `Avatar` adds `shape` (`circle` / `rounded`) and per-person colors through `colorSeed` / `colorIndex`.

### Improvements and fixes

- Chat bubbles are the same color on both sides, with names and times outside the bubble; group headers align with the outer edge of the bubbles.
- Stat strip cells can be pressed and can share the row evenly; `StatCard` keeps the change below the number.
- The icon rail is one size larger (36 cells, 20 icons) with filled icons for the current page; icon-only actions all have tooltips.
- Filter menus and dropdowns are sized by the trigger and options; the command palette no longer shifts left in narrow windows.
- `QueryTable` no longer flashes the skeleton when querying again after a batch; rebuilding after paging and filtering is spread over frames.
- Loose motion values moved into tokens; color themes and the docs site palette are updated.
- The docs site and galleries are rebuilt, with the same structure for the touch and desktop galleries.

## 0.2.0 (2026-12-09)

Size and tone names follow the component standard (`docs/component-standard.md`, §1, §2).

### Changes required when upgrading

- `ListRow` `size`: `md` changes from 36 to 32 (the old compact `sm` row) and the default size is renamed `lg` (36). Change `size="md"` to `size="lg"`; the old `sm` still works and equals the new `md`. An explicit `height` always wins over `size`; compact rows keep their horizontal padding regardless of `height`, and on touch a pressable row shorter than 44 gets hitSlop up to 44.
- `QueryTable` `density` and `ColumnSettings` `density` / `onDensity`: the compact value is `compact`, `onDensity` reports `'compact'` (was `'dense'`), and its parameter type narrows to the new `TableDensityValue` (`'default' | 'compact'`). Inputs (`density`, `TableDensity`) still accept `'dense'` as compact; when reading values stored by an older version, accept both `'compact'` and `'dense'`.
- These exports are removed without aliases:
  - `ChatComposerFrame` in `nacre/chat` → `ComposerFrame`.
  - `CallStatusCard` in `nacre/call` → `CallPanelHeader` (the call panel header; the app lays out the rest of the status card).
  - `TouchTextArea` → `TextField` with `multiline` (lines via `rows`).
  - `RailTabs` / `RailTabItem` → `Tabs variant="rail"`.
  - `POPUP_CARD`, `fadeStyle`, `SHELL_CARD_CLASS`: no replacement. Content areas no longer draw floating cards; use `FloatSurface` for popups.

### Renamed, old names still work

Deprecated; when both are given the new name wins: `ListActionRow` `size="md"` → `lg`, `IconBadge` `size="sm"` → `xs`, `Button` `tone="danger"` → `destructive`, `Badge` `tone="attention"` → `destructive`, `toast.show` `kind` → `tone` (`error` → `destructive`), `QueryColumn` `tone` → `emphasis`, `DescriptionList` `density="comfortable"` → `default`, `FloatSurface` `bare` / `solid` / `mark` → `variant` (`shadow` / `solid` / `mark`).

### Other

`TEXT_SIZE` becomes stable.

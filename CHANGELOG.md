# Changelog

## 1.0.0 (unreleased)

First release, with the same engine and stylesheet as react-skeletonix 2.1.0, plus its unreleased fixes: `<progress>` / `<meter>` bars, textarea resize grips and checked radio marks no longer show through the skeleton.

### Added
- `[skeleton]` directive: an element becomes its own skeleton while loading.
- `<skx-skeleton>`: wraps any content, including components (`display: contents`).
- `*skeletonFor`: skeleton rows for lists and tables without wrapper elements; rows are reused when the data arrives.
- `provideSkeleton()` for app-wide or per-component defaults (like react-skeletonix's `SkeletonTheme`).
- `<skx-keep>`, `<skx-ignore>`, `<skx-unite>`, `<skx-skeleton-scope>` and `injectSkeletonState()`.
- Options: `variant`, `animate`, `duration`, `stagger`, `lazy`, `fillEmpty`, `baseColor`, `highlightColor`, `colorScheme`,
  `surfaces`, `borderRadius`, `circle`, `container`, `randomWidth`, `excludeSelector`, `exceptTags`, `exceptTagGroups`.

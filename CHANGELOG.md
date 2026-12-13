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
- Adaptive colours: with `surfaces: 'visible'`, coloured surfaces (a blue chat bubble) and surfaces close to the skeleton
  grey get skeleton colours derived from their own background.
- SVG charts keep their shape: bars, lines and labels of a large SVG are drawn in the skeleton colour instead of one block.
- Touching blocks (a menu of buttons without margins) get a small visible gap; painting only, sizes and layout are unchanged.
- `dynamic` (default `false`, like react-skeletonix): when `true`, only content waiting for data becomes skeleton; static labels, legends, button captions,
  icons and images with a source stay visible. `data-skeleton="dynamic"` marks placeholder text as data.

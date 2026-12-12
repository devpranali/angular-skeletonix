# angular-skeletonix

**Automatic skeleton loaders for Angular.** Mark any element or component as loading and its skeleton is generated from its own markup: text becomes lines, images and buttons become blocks, and the layout stays identical, so nothing moves when the data arrives.

- **Zero config**: no hand-made placeholder components to keep in sync with the real UI
- **Standalone & signals**: Angular 19+, no NgModule
- **Lists and tables**: `*skeletonFor` renders skeleton rows without wrapper elements, so `<tbody>` stays valid
- **Shimmer, pulse, wave and blink** animations, light / dark / auto colour schemes
- **SSR ready** and accessible (`aria-busy`, `inert`, reduced motion)
- Same engine and stylesheet as [react-skeletonix](https://www.npmjs.com/package/react-skeletonix)

Docs: https://doc.react-skeletonix.devpranali.com/angular

## Install

```bash
npm install angular-skeletonix
```

Add the stylesheet once, in `angular.json` (`projects.<app>.architect.build.options.styles`):

```json
"styles": ["node_modules/angular-skeletonix/style.css", "src/styles.css"]
```

or in your global `styles.css`:

```css
@import 'angular-skeletonix/style.css';
```

## Usage

### One element: `[skeleton]`

```ts
import { Component, signal } from '@angular/core';
import { SkeletonDirective } from 'angular-skeletonix';

@Component({
  selector: 'app-profile',
  imports: [SkeletonDirective],
  template: `
    <article class="card" [skeleton]="loading()">
      <img [src]="user()?.avatar" alt="" class="avatar" />
      <h3>{{ user()?.name }}</h3>
      <p>{{ user()?.bio }}</p>
      <button type="button">Follow</button>
    </article>
  `,
})
export class ProfileComponent {
  loading = signal(true);
  user = signal<User | null>(null);
}
```

While `loading` is `true` the card is drawn as its own skeleton. Empty text such as `{{ user()?.name }}` before the data arrives still gets a line.

Options go in `skeletonOptions`:

```html
<article [skeleton]="loading()" [skeletonOptions]="{ variant: 'pulse', surfaces: 'outlined' }">…</article>
```

### Any content: `<skx-skeleton>`

Wraps several elements or your own components. It renders no box of its own (`display: contents`).

```html
<skx-skeleton [loading]="loading()" variant="wave" surfaces="outlined">
  <app-user-card [user]="user()" />
  <app-stats [stats]="stats()" />
</skx-skeleton>
```

### Lists and tables: `*skeletonFor`

```html
<tbody>
  <tr *skeletonFor="let user of users(); loading: loading(); count: 6">
    <td>{{ user?.name }}</td>
    <td>{{ user?.email }}</td>
  </tr>
</tbody>
```

While loading, `count` rows are rendered with `null` (or `placeholder: …`) as the item; afterwards one row per item. The same rows are reused when the data arrives.

| Microsyntax key | Input | Default | |
| --- | --- | --- | --- |
| `of` | `skeletonForOf` | | Items once loaded (array or single item) |
| `loading` | `skeletonForLoading` | `false` | Show skeleton rows |
| `count` | `skeletonForCount` | `1` | Number of skeleton rows |
| `placeholder` | `skeletonForPlaceholder` | `null` | Item passed to the template while loading |
| `options` | `skeletonForOptions` | | Skeleton options |

The template context also has `index` and `loading`.

### App-wide defaults: `provideSkeleton()`

Like react-skeletonix's `<SkeletonTheme>`:

```ts
bootstrapApplication(App, {
  providers: [provideSkeleton({ variant: 'pulse', surfaces: 'outlined', colorScheme: 'auto' })],
});
```

It also works in a component's `providers`; nested providers are merged.

### Static UI stays visible (`dynamic`, on by default)

Only content that is still waiting for data becomes a skeleton. While loading, your bindings render empty, so
angular-skeletonix can tell what is static: labels, legends, headings, button captions, icons and images with a source
stay visible; empty values, form fields, toggles, charts and images without a source are drawn as skeleton.

```html
<form [skeleton]="loading()">
  <label>First name <input [value]="profile()?.firstName ?? ''" /></label>   <!-- label visible, input skeleton -->
  <h3>{{ profile()?.title }}</h3>                                         <!-- empty: skeleton line -->
  <button type="submit">Save changes</button>                             <!-- visible -->
</form>
```

- Text that is placeholder data, or mixes data with fixed words (`{{ count }} reviews`), needs
  `data-skeleton="dynamic"` so it is drawn as skeleton.
- `*skeletonFor` rows are data, so they are always fully drawn (unless their own `options` set `dynamic: true`).
- `dynamic: false` draws everything, including static text.

### Coloured surfaces and charts

With `surfaces: 'visible'`, cards and bubbles keep their background. A coloured surface (a blue chat bubble) or one
close to the skeleton grey gets skeleton colours derived from its own background, so the bars on a blue bubble are a
lighter blue instead of grey. Neutral white or dark cards keep the default colours.

A large SVG with several shapes (at least 80×60 px, three or more shapes) is treated as a chart: its bars, lines and
labels keep their geometry in the skeleton colour and the chart pulses. Small icons are still one block; add
`data-skeleton="block"` to an SVG to force a block.

### Controlling what is drawn

```html
<skx-skeleton [loading]="loading()">
  <skx-keep><span class="badge">New</span></skx-keep>      <!-- shown as is -->
  <skx-ignore><app-tooltip /></skx-ignore>                 <!-- hidden, keeps its space -->
  <skx-unite><h3>Title</h3><p>Subtitle</p></skx-unite>    <!-- each child: one block -->
</skx-skeleton>
```

Or with attributes and classes: `data-skeleton="keep | ignore | unite | block | line"`, `.not-skeleton`, and the shape classes `sk-block`, `sk-circle`, `sk-pill`, `sk-rect`, `sk-line`.

### Placeholder text inside your components: `injectSkeletonState()`

```ts
@Component({ template: `<h3>{{ loading() ? 'Placeholder name' : user.name }}</h3>` })
export class UserName {
  readonly loading = injectSkeletonState();
}
```

### Overlays and menus: `<skx-skeleton-scope>`

Content attached elsewhere in the DOM (CDK overlay, dialog) can join the nearest loading skeleton:

```html
<skx-skeleton-scope><app-menu-items /></skx-skeleton-scope>
```

### Import everything

```ts
import { SKELETON_IMPORTS } from 'angular-skeletonix';

@Component({ imports: [SKELETON_IMPORTS], … })
```

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'shimmer' \| 'pulse' \| 'wave' \| 'blink' \| 'none'` | `'shimmer'` | Animation style |
| `animate` | `boolean` | `true` | `false` renders static blocks |
| `duration` | `number` | `1.5` | Animation length in seconds |
| `stagger` | `boolean \| number` | `true` | Delay between copies (`true` = 0.1s) |
| `lazy` | `boolean` | `false` | Only animate copies in the viewport |
| `dynamic` | `boolean` | `true` | Only draw content waiting for data; static labels and captions stay visible |
| `fillEmpty` | `boolean` | `true` | Show a line for empty text elements |
| `baseColor` | `string` | `#f0f0f0` | Block colour |
| `highlightColor` | `string` | `#fcfcfc` | Shimmer / wave highlight colour |
| `colorScheme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Default colours; `auto` follows the OS |
| `surfaces` | `'hidden' \| 'outlined' \| 'visible'` | `'hidden'` | Keep the borders or the whole surface of cards and panels |
| `borderRadius` | `number \| string` | `4px` | Radius of text lines |
| `circle` | `boolean` | `false` | Render every block as a circle |
| `container` | `boolean` | `false` | Render each root as one solid block |
| `randomWidth` | `boolean \| [min, max]` | `false` | Vary text line widths |
| `excludeSelector` | `string` | | Hide matching elements (space kept) |
| `exceptTags` | `string[]` | | Tags shown as is, e.g. `['button']` |
| `exceptTagGroups` | `HtmlTagGroup[]` | | Tag groups shown as is, e.g. `['MEDIA_TAGS']` |

CSS variables: `--skx-base-color`, `--skx-highlight-color`, `--skx-duration`, `--skx-border-radius`.

## License

MIT

## Development

```bash
npm install
npm run check      # lint + typecheck + unit tests
npm run build      # ng-packagr -> dist/
npm run release    # check, build and publish dist/
```

`src/utils/marks.ts`, `src/utils/highlights.ts`, `src/constants/tags.ts` and `src/style.css` are shared with
[react-skeletonix](https://github.com/devpranali/react-skeletonix) and must stay identical to it (apart from the log
prefix). Change them there first, then copy them here.

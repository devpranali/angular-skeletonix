# angular-skeletonix

[![npm version](https://img.shields.io/npm/v/angular-skeletonix.svg?style=flat-square)](https://www.npmjs.com/package/angular-skeletonix)
[![npm downloads](https://img.shields.io/npm/dm/angular-skeletonix.svg?style=flat-square)](https://www.npmjs.com/package/angular-skeletonix)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)
[![Angular](https://img.shields.io/badge/Angular-19%2B-dd0031.svg?style=flat-square)](https://angular.dev)

**[👉 Full Documentation & Live Examples](https://doc.react-skeletonix.devpranali.com/angular)**

**Wrap any component and get its skeleton automatically.** `angular-skeletonix` masks your *real* UI while it loads: text becomes grey lines, images, buttons and inputs become blocks, and the layout stays exactly the same. No separate skeleton components to design or keep in sync.

- 🧠 **Automatic**: works on plain HTML, your own components (including `OnPush` and nested components) and third-party components
- 🏷️ **Static UI can stay visible**: with `dynamic: true`, labels, headings and buttons stay readable and only the values waiting for data become skeleton
- 🧩 **Built for complex UIs**: paragraphs become separate lines, empty fields still show a line, tables, forms, SVG and canvas charts, overlays and nested skeletons
- 📐 **Layout-safe**: no size or display changes; `<skx-skeleton>` is `display: contents` and `*skeletonFor` adds no wrapper, so `<tbody>` stays valid
- 🎨 **Themeable**: shimmer, pulse, wave, blink or static; light/dark/auto colours; coloured surfaces get matching skeleton colours
- ♿ **Accessible**: loading content is `inert` and `aria-busy`, and respects `prefers-reduced-motion`
- ⚡ **Modern Angular**: standalone, signals, zoneless or zone.js, SSR and hydration; Angular 19+, no dependencies besides Angular

Same engine and stylesheet as [react-skeletonix](https://www.npmjs.com/package/react-skeletonix), so a screen looks the same in both.

## Installation

```bash
npm install angular-skeletonix
```

Add the stylesheet once, in your global `styles.css`:

```css
@import 'angular-skeletonix/style.css';
```

or in `angular.json` (`projects.<app>.architect.build.options.styles`):

```json
"styles": ["node_modules/angular-skeletonix/style.css", "src/styles.css"]
```

## Quick start: wrap your components

```ts
import { Component, signal } from '@angular/core';
import { SKELETON_IMPORTS } from 'angular-skeletonix';

@Component({
  selector: 'app-account',
  imports: [SKELETON_IMPORTS, UserCard, OrderSummary],
  template: `
    <skx-skeleton [loading]="loading()">
      <app-user-card [user]="user()" />
      <app-order-summary [order]="order()" />
    </skx-skeleton>
  `,
})
export class AccountPage {
  readonly loading = signal(true);
  readonly user = signal<User | undefined>(undefined);
  readonly order = signal<Order | undefined>(undefined);
}
```

While `loading` is `true`, `UserCard` and `OrderSummary` are rendered with their real layout and every value becomes a skeleton block. Your components need no changes: they render empty bindings such as `{{ user()?.name }}` while the data is `undefined`, and each empty value still gets a line. When `loading` is `false`, everything the skeleton added is removed.

`<skx-skeleton>` has no box of its own (`display: contents`), so the wrapped components stay direct items of your grid or flex layout.

### Data from an API

Bind `loading` to the request state and pass the data as it is (`undefined` while loading):

```ts
// HttpClient + toSignal (any Angular version)
readonly user = toSignal(inject(HttpClient).get<User>('/api/users/42'));
readonly loading = computed(() => this.user() === undefined);
// <skx-skeleton [loading]="loading()"><app-user-card [user]="user()" /></skx-skeleton>

// httpResource (Angular 19.2+): refetches when id() changes
readonly product = httpResource<Product>(() => `/api/products/${this.id()}`);
// <skx-skeleton [loading]="product.isLoading()"><app-product-view [product]="product.value()" /></skx-skeleton>

// Lists
// <tr *skeletonFor="let u of users.value(); loading: users.isLoading(); count: 6">…</tr>
```

On an error, turn `loading` off and show your error UI. More patterns (RxJS, stores): [Load data from an API](https://doc.react-skeletonix.devpranali.com/angular/guides#api-data).

### One element: `[skeleton]`

```html
<article class="card" [skeleton]="loading()">
  <img [src]="user()?.avatar" alt="" class="avatar" />
  <h3>{{ user()?.name }}</h3>
  <p>{{ user()?.bio }}</p>
  <button type="button">Follow</button>
</article>
```

Options go in `skeletonOptions`:

```html
<article [skeleton]="loading()" [skeletonOptions]="{ variant: 'pulse', surfaces: 'outlined' }">…</article>
```

> **Tip:** an element with no text and no size has nothing to show. Empty text elements get a line automatically (`fillEmpty`); give other empty placeholders a size (`width`/`height`).

## Lists and tables: `*skeletonFor`

```html
<tbody>
  <tr *skeletonFor="let user of users(); loading: loading(); count: 6">
    <td>{{ user?.name }}</td>
    <td>{{ user?.email }}</td>
  </tr>
</tbody>
```

While loading, `count` rows are rendered with `null` (or `placeholder`) as the item; afterwards one row per item. The rows are reused when the data arrives, and no wrapper element is added.

| Microsyntax key | Input | Default | Description |
| :--- | :--- | :--- | :--- |
| `of` | `skeletonForOf` | | Items once loaded (array or a single item) |
| `loading` | `skeletonForLoading` | `false` | Show skeleton rows |
| `count` | `skeletonForCount` | `1` | Number of skeleton rows |
| `placeholder` | `skeletonForPlaceholder` | `null` | Item passed to the template while loading |
| `options` | `skeletonForOptions` | | Skeleton options |

The template context also has `index` and `loading`. Rows are drawn from placeholder data, so they are always fully skeleton (`dynamic` does not apply unless their own `options` set it).

## Static UI stays visible: `dynamic`

Off by default, exactly like react-skeletonix: everything inside a loading skeleton is drawn. Turn it on per skeleton (`[skeletonOptions]="{ dynamic: true }"`, `[dynamic]="true"` on `<skx-skeleton>`) or for the whole app (`provideSkeleton({ dynamic: true })`). While loading, your bindings render empty, so angular-skeletonix can tell what is static: labels, legends, headings, button captions, icons and images with a source stay visible; empty values, form fields, toggles, charts and images without a source become skeleton.

```html
<form [skeleton]="loading()" [skeletonOptions]="{ dynamic: true }">
  <label>First name <input [value]="profile()?.firstName ?? ''" /></label>   <!-- label visible, input skeleton -->
  <h3>{{ profile()?.title }}</h3>                                         <!-- empty: skeleton line -->
  <button type="submit">Save changes</button>                             <!-- visible -->
</form>
```

- Text that is placeholder data, or mixes data with fixed words (`{{ count }} reviews`), needs `data-skeleton="dynamic"` so it is drawn as skeleton.
- Without `dynamic: true` (the default, `false`), everything is drawn, including static text.

## How blocks are chosen

| Element | While loading |
| :--- | :--- |
| Text: `p`, `h1`–`h6`, `label`, and any element that only contains text (`<div>John</div>`, `<a>`, `<td>`, `<span>`) | One rounded bar per line of text |
| Text mixed with inline elements: `<div>12 items <svg/></div>`, `<span>$<b>9</b>.99</span>` | One text line |
| Text next to form fields or blocks: `<label>Name <input/></label>` | A bar behind the text only; the field gets its own shape |
| Empty text while data is undefined: `<h3>{{ user?.name }}</h3>`, `<td></td>` | Still one line (see `fillEmpty`) |
| `img`, `svg`, `input`, `textarea`, `select`, `button` | A block of the same size and shape |
| `video`, `canvas`, `iframe`, checkboxes, radios, sliders, colour/file inputs, `progress`, `meter` | A solid block covering the element (native controls hidden) |
| Large SVG charts (80×60 px or more, three or more shapes) | Bars, lines and labels keep their geometry in the skeleton colour |
| Empty elements with a size (an avatar `div`, a toggle track) | A block; your `border-radius` is kept |
| Blocks that touch each other (menu items, segmented buttons) | Separate blocks with a small gap; layout unchanged |
| Layout containers (cards, rows, grids, tables) | Invisible background/border; layout unchanged (see `surfaces`) |

### Card surfaces

By default only the content is drawn, and cards, columns and panels around it become invisible. Use `surfaces` to keep them:

```html
<skx-skeleton [loading]="loading()" surfaces="visible">   <!-- 'hidden' | 'outlined' | 'visible' -->
  <app-kanban-board />
</skx-skeleton>
```

| `surfaces` | Cards, panels and other containers while loading |
| :--- | :--- |
| `'hidden'` (default) | Invisible: only the content blocks show |
| `'outlined'` | Borders kept, backgrounds and shadows hidden (a wireframe look) |
| `'visible'` | Background, border and shadow kept; the content inside becomes the skeleton |

With `'visible'`, a coloured surface (a blue chat bubble) gets skeleton colours derived from its own background, so the bars on it are a lighter blue instead of grey.

## Controlling the output

```html
<skx-skeleton [loading]="loading()">
  <skx-keep><app-logo /></skx-keep>                        <!-- shown as is -->
  <skx-ignore><app-badge /></skx-ignore>                   <!-- invisible, keeps its space -->
  <skx-unite><app-chart /></skx-unite>                     <!-- one solid block -->
  <h2>Dashboard</h2>
</skx-skeleton>
```

The same works without components, on any element:

| Attribute / class | Effect |
| :--- | :--- |
| `data-skeleton="keep"` or `.not-skeleton` | Shown as is, including its children |
| `data-skeleton="ignore"` | Hidden while loading, space kept |
| `data-skeleton="unite"` | One solid block |
| `data-skeleton="dynamic"` | Always drawn as skeleton (placeholder or mixed text) |
| `data-skeleton="block"` / `.sk-block` | Force a block |
| `data-skeleton="line"` / `.sk-line` | Force a text line |
| `.sk-circle`, `.sk-pill`, `.sk-rect` | Force a shape |

Or by selector, scoped to one skeleton (also applies inside child components):

```html
<skx-skeleton [loading]="loading()" [exceptTags]="['button']" excludeSelector=".badge">
  <app-toolbar />
</skx-skeleton>
```

## Complex UIs

**Know you are inside a skeleton.** `injectSkeletonState()` returns a signal that is `true` while the nearest skeleton is loading, so a component can render placeholder text or skip work:

```ts
@Component({
  selector: 'app-price',
  template: `<strong>{{ loading() ? '$00.00' : '$' + value() }}</strong>`,
})
export class Price {
  readonly value = input<number>();
  readonly loading = injectSkeletonState();
}
```

**Overlays, menus and dialogs** (CDK overlay, content moved to `document.body`) render outside the skeleton's DOM. Wrap their content in `<skx-skeleton-scope>` to join the nearest loading skeleton:

```html
<ng-template cdkConnectedOverlay …>
  <skx-skeleton-scope><app-menu-items /></skx-skeleton-scope>
</ng-template>
```

**Long lists.** Every animated block costs a little, so for hundreds of rows use `lazy`: only the rows on screen animate.

```html
<div *skeletonFor="let row of rows(); loading: loading(); count: 200; options: { lazy: true }">…</div>
```

**Nested skeletons.** A skeleton inside a loading skeleton is masked by the outer one, can load on its own when the outer one is done, and `injectSkeletonState()` reports `true` inside either.

## API

| Export | Kind | Description |
| :--- | :--- | :--- |
| `SkeletonComponent` | `<skx-skeleton>` | Wraps any content or components. Every option is an input. |
| `SkeletonDirective` | `[skeleton]` | One element; options in `[skeletonOptions]`. |
| `SkeletonForDirective` | `*skeletonFor` | Lists and table rows. |
| `SkeletonKeep`, `SkeletonIgnore`, `SkeletonUnite` | `<skx-keep>`, `<skx-ignore>`, `<skx-unite>` | Control how their content is drawn. |
| `SkeletonScope` | `<skx-skeleton-scope>` | Content rendered elsewhere (overlays) joins the nearest skeleton. |
| `SKELETON_IMPORTS` | array | All of the above, for `imports: [SKELETON_IMPORTS]`. |
| `provideSkeleton(options)` | provider | App-wide or component-wide defaults. |
| `injectSkeletonState()` | function | `Signal<boolean>`: is the nearest skeleton loading? |
| `SKELETON_DEFAULTS`, `SKELETON_OPTIONS`, `SKELETON_STATE` | constants / tokens | Library defaults and the DI tokens behind the provider and state. |

### Options

Inputs of `<skx-skeleton>`, keys of `[skeletonOptions]`, `*skeletonFor`'s `options` and `provideSkeleton()`.

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| **`loading`** | `boolean` | required | `<skx-skeleton>` only: show the skeleton (`true`) or the real content. |
| `variant` | `'shimmer' \| 'pulse' \| 'wave' \| 'blink' \| 'none'` | `'shimmer'` | Animation style. |
| `animate` | `boolean` | `true` | `false` renders static blocks. |
| `duration` | `number` | `1.5` | Animation length in seconds. |
| `stagger` | `boolean \| number` | `true` | Delay between list rows (`true` = `0.1`s). |
| `lazy` | `boolean` | `false` | Only animate the rows that are in the viewport. |
| `dynamic` | `boolean` | `false` | `true`: only draw content waiting for data; static labels and captions stay visible. |
| `fillEmpty` | `boolean` | `true` | Show a line for empty text elements. |
| `baseColor` | `string` | `#f0f0f0` | Block colour. |
| `highlightColor` | `string` | `#fcfcfc` | Shimmer/wave highlight colour. |
| `colorScheme` | `'light' \| 'dark' \| 'auto'` | `'light'` | Default colours; `auto` follows the OS. |
| `surfaces` | `'hidden' \| 'outlined' \| 'visible'` | `'hidden'` | Keep the borders or the whole surface of cards and panels. |
| `borderRadius` | `number \| string` | `4px` | Radius of text lines. |
| `circle` | `boolean` | `false` | Render every block as a circle. |
| `container` | `boolean` | `false` | Render each root as one solid block. |
| `randomWidth` | `boolean \| [min, max]` | `false` | Vary text line widths (percent, stable between renders). |
| `excludeSelector` | `string` | | Elements hidden while loading (space kept). |
| `exceptTags` | `string[]` | | Tags shown as is, e.g. `['button']`. |
| `exceptTagGroups` | `HtmlTagGroup[]` | | Groups shown as is: `TEXT_TAGS`, `MEDIA_TAGS`, `FORM_TAGS`, `LIST_TAGS`, `TABLE_TAGS`, `STRUCTURE_TAGS`, `INTERACTIVE_TAGS`, `METADATA_TAGS`, `MISC_TAGS`. |

## TypeScript

Types ship with the package:

```ts
import type {
  SkeletonOptions,          // every option above
  ResolvedSkeletonOptions,  // options with defaults applied
  SkeletonVariant,          // 'shimmer' | 'pulse' | 'wave' | 'blink' | 'none'
  SkeletonColorScheme,      // 'light' | 'dark' | 'auto'
  SkeletonSurfaces,         // 'hidden' | 'outlined' | 'visible'
  SkeletonState,
  HtmlTagGroup,             // values for exceptTagGroups
} from 'angular-skeletonix';
```

## Theming

Set defaults for the whole app with `provideSkeleton()` (like react-skeletonix's `<SkeletonTheme>`):

```ts
import { provideSkeleton } from 'angular-skeletonix';

bootstrapApplication(App, {
  providers: [provideSkeleton({ colorScheme: 'auto', variant: 'wave', duration: 2 })],
});
```

It also works in a component's `providers`; nested providers are merged, and options on a skeleton win.

Or with CSS variables:

```css
:root {
  --skx-base-color: #e5e7eb;
  --skx-highlight-color: #f3f4f6;
  --skx-duration: 1.2s;
  --skx-border-radius: 6px;
  --skx-line-gap: 0.2em; /* space between text line bars */
}
```

## SSR and hydration

Skeleton classes and attributes are rendered on the server, so the first HTML already shows the skeleton; the per-element pass runs in the browser after hydration. Works with `@angular/ssr`, prerendering, zoneless and zone.js apps, and `randomWidth` is deterministic, so there are no hydration mismatches.

## Accessibility

While loading, every skeleton root gets `aria-busy="true"` and `inert`: placeholder text is not announced, and nothing inside can be focused or clicked. Animations stop when the user prefers reduced motion.

## Compatibility

| | Supported |
| :--- | :--- |
| Angular | 19, 20, 21 and later (standalone components and signals) |
| Change detection | zoneless and zone.js, `OnPush` components |
| Rendering | browser, SSR with hydration, prerendering |
| Browsers | all evergreen browsers |

On the client, each element is classified once by a small DOM pass, so the stylesheet only needs cheap attribute rules. Server-rendered HTML shown before hydration uses CSS-only detection with `:has()` (Chrome 105+, Safari 15.4+, Firefox 121+). Per-line text bars need the `lh` unit (Chrome 109+, Safari 16.4+, Firefox 120+); older browsers show one block per paragraph. Text next to form fields is drawn with the CSS Custom Highlight API (Chrome 105+, Safari 17.2+, Firefox 140+); older browsers leave that text blank.

**Known limitations**
- Text next to form fields or blocks is drawn as a static bar: it does not shimmer.
- Content kept with `<skx-keep>` is visible but not interactive while loading (the skeleton is `inert`).
- Shadow DOM content (`ViewEncapsulation.ShadowDom`, web components) cannot be styled from outside.

## Coming from react-skeletonix

| react-skeletonix | angular-skeletonix |
| :--- | :--- |
| `<Skeleton loading>…</Skeleton>` | `<skx-skeleton [loading]>…</skx-skeleton>` or `[skeleton]` |
| `<Skeleton data count>{(item) => …}</Skeleton>` | `*skeletonFor="let item of items(); loading: …; count: …"` |
| `<SkeletonTheme>` | `provideSkeleton()` |
| `useSkeleton()` | `injectSkeletonState()` |
| `SkeletonKeep` / `SkeletonIgnore` / `SkeletonUnite` | `<skx-keep>` / `<skx-ignore>` / `<skx-unite>` |
| `SkeletonScope` | `<skx-skeleton-scope>` |

Options and their defaults, CSS classes, `data-skeleton` attributes and CSS variables are the same, so the same markup gets the same skeleton.

## Development

```bash
npm install
npm run check      # lint + typecheck + unit tests
npm run build      # ng-packagr -> dist/
npm run release    # check, build and publish dist/
```

`src/utils/marks.ts`, `src/utils/highlights.ts`, `src/constants/tags.ts` and `src/style.css` are shared with [react-skeletonix](https://github.com/devpranali/react-skeletonix) and must stay identical to it (apart from the log prefix). Change them there first, then copy them here.

## License

MIT © Amit Kumar

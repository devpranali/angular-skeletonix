import { inject, InjectionToken, type Provider } from '@angular/core';
import type { HtmlTagGroup } from './constants/tags';

export type SkeletonVariant = 'shimmer' | 'pulse' | 'wave' | 'blink' | 'none';
export type SkeletonColorScheme = 'light' | 'dark' | 'auto';
export type SkeletonSurfaces = 'hidden' | 'outlined' | 'visible';

/** Options shared by every skeleton, and by provideSkeleton(). Same names and defaults as react-skeletonix. */
export interface SkeletonOptions {
  /** Animation length in seconds. Default `1.5`. */
  duration?: number;
  /** Set `false` for static blocks. Default `true`. */
  animate?: boolean;
  /** Animation style. Default `'shimmer'`. */
  variant?: SkeletonVariant;
  /** Colour of the skeleton blocks. */
  baseColor?: string;
  /** Colour of the moving highlight (shimmer / wave). */
  highlightColor?: string;
  /** Corner radius of text blocks, e.g. `8` or `'0.5rem'`. Default `4px`. */
  borderRadius?: string | number;
  /** Default colours for light or dark UIs; `'auto'` follows the OS. Default `'light'`. */
  colorScheme?: SkeletonColorScheme;
  /**
   * Cards, panels and other containers while loading: `'hidden'` (default)
   * shows only the content blocks, `'outlined'` keeps their borders,
   * `'visible'` keeps their background, border and shadow.
   */
  surfaces?: SkeletonSurfaces;
  /** Render every block as a circle. */
  circle?: boolean;
  /** Render each skeleton root as one solid block. */
  container?: boolean;
  /** Vary the width of text lines, optionally within `[min, max]` percent. */
  randomWidth?: boolean | [number, number];
  /** Show a line for empty text elements (e.g. `<h3>{{ user?.name }}</h3>` before data arrives). Default `true`. */
  fillEmpty?: boolean;
  /**
   * Only draw content that is still waiting for data. Text that is already there
   * while loading (labels, legends, headings, button captions), icons and images with
   * a source stay visible; empty bindings, form fields, charts and media without a
   * source become skeleton. Mark placeholder text with `data-skeleton="dynamic"`.
   * `*skeletonFor` rows are always fully drawn unless their own options set it.
   * Default `false` (everything is drawn), the same as react-skeletonix.
   */
  dynamic?: boolean;
  /** Delay between copies in seconds (`true` = 0.1s). Default `true`. */
  stagger?: boolean | number;
  /** Only animate while the skeleton is in the viewport. */
  lazy?: boolean;
  /** Elements matching this selector are hidden (space is kept) while loading. */
  excludeSelector?: string;
  /** Tags shown as-is (not masked) while loading, e.g. `['button']`. */
  exceptTags?: string[];
  /** Tag groups shown as-is while loading, e.g. `['MEDIA_TAGS']`. */
  exceptTagGroups?: HtmlTagGroup[];
}

export type ResolvedSkeletonOptions = SkeletonOptions &
  Required<Pick<SkeletonOptions, 'animate' | 'variant' | 'colorScheme' | 'surfaces' | 'fillEmpty' | 'dynamic' | 'stagger' | 'lazy'>>;

export const SKELETON_DEFAULTS: ResolvedSkeletonOptions = {
  animate: true,
  variant: 'shimmer',
  colorScheme: 'light',
  surfaces: 'hidden',
  fillEmpty: true,
  dynamic: false,
  stagger: true,
  lazy: false,
};

/** Default options for every skeleton below the injector that provides it. Use provideSkeleton(). */
export const SKELETON_OPTIONS = new InjectionToken<SkeletonOptions>('SKELETON_OPTIONS');

export function definedOnly<O extends object>(obj: O | null | undefined): Partial<O> {
  const out: Partial<O> = {};
  if (!obj) return out;
  (Object.keys(obj) as (keyof O)[]).forEach((k) => {
    if (obj[k] !== undefined) out[k] = obj[k];
  });
  return out;
}

/**
 * Sets default skeleton options, like react-skeletonix's <SkeletonTheme>.
 *
 *   bootstrapApplication(App, { providers: [provideSkeleton({ variant: 'pulse' })] });
 *
 * Can also be used in a component's `providers`; nested providers are merged
 * with the ones above them.
 */
export function provideSkeleton(options: SkeletonOptions): Provider {
  return {
    provide: SKELETON_OPTIONS,
    useFactory: () => ({ ...inject(SKELETON_OPTIONS, { optional: true, skipSelf: true }), ...definedOnly(options) }),
  };
}

/** Inherited defaults merged with per-skeleton options. */
export function resolveOptions(inherited: SkeletonOptions | null, own: SkeletonOptions | null | undefined): ResolvedSkeletonOptions {
  return { ...SKELETON_DEFAULTS, ...definedOnly(inherited), ...definedOnly(own) };
}

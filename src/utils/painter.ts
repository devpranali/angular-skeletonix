import { RendererStyleFlags2, type Renderer2 } from '@angular/core';
import { decorateSubtrees, tagsSelector, validSelector } from './marks';
import type { ResolvedSkeletonOptions } from '../options';

/** Classes every root of a loading skeleton gets (same as react-skeletonix). */
export function rootClasses(o: ResolvedSkeletonOptions): string[] {
  return [
    'skx-loading',
    `skx-v-${o.variant}`,
    o.circle ? 'skx-circle' : '',
    o.container ? 'skx-container' : '',
    o.randomWidth ? 'skx-random' : '',
    o.colorScheme !== 'light' ? `skx-scheme-${o.colorScheme}` : '',
    o.surfaces !== 'hidden' ? `skx-surfaces-${o.surfaces}` : '',
    o.fillEmpty ? '' : 'skx-no-fill',
  ].filter(Boolean);
}

/** CSS variables for options that are not classes. */
export function baseVars(o: ResolvedSkeletonOptions): Record<string, string> {
  const vars: Record<string, string> = {};
  if (o.duration !== undefined) vars['--skx-duration'] = `${o.duration}s`;
  if (o.baseColor) vars['--skx-base-color'] = o.baseColor;
  if (o.highlightColor) vars['--skx-highlight-color'] = o.highlightColor;
  if (o.borderRadius !== undefined) {
    vars['--skx-border-radius'] = typeof o.borderRadius === 'number' ? `${o.borderRadius}px` : o.borderRadius;
  }
  return vars;
}

// Deterministic "random" widths: stable across change detection and SSR/CSR.
function widthVars(randomWidth: ResolvedSkeletonOptions['randomWidth'], index: number): Record<string, string> {
  if (!randomWidth) return {};
  const [min, max] = Array.isArray(randomWidth) ? randomWidth : [60, 100];
  const pick = (n: number) => {
    const x = Math.sin((index + 1) * 9301 + n * 49297) * 233280;
    return `${Math.round(min + (x - Math.floor(x)) * (max - min))}%`;
  };
  return { '--skx-w1': pick(1), '--skx-w2': pick(2), '--skx-w3': pick(3) };
}

/** Variables for copy `index` of a skeleton: base variables, random widths and the stagger delay. */
export function copyVars(o: ResolvedSkeletonOptions, index: number): Record<string, string> {
  const step = o.stagger === false ? 0 : typeof o.stagger === 'number' ? o.stagger : 0.1;
  return { ...baseVars(o), ...widthVars(o.randomWidth, index), '--skx-delay': `${+(step * index).toFixed(3)}s` };
}

/**
 * Put on every painted root. In server-rendered HTML it tells the browser that the
 * skeleton classes and attributes already on the element came from the server, so
 * after hydration they are removed when loading ends (an element's own `inert` or
 * `aria-busy` has no marker and is never touched).
 */
export const PAINTED_ATTR = 'data-skx-root';

interface AppliedRoot {
  el: Element;
  classes: string[];
  vars: string[];
  attrs: string[];
}

/**
 * Puts the skeleton classes, variables and accessibility attributes on a set
 * of root elements, classifies their content (browser only) and removes
 * exactly what it added on clear(). Used by every skeleton directive.
 */
export class SkeletonPainter {
  private applied: AppliedRoot[] = [];
  private undecorate: (() => void) | null = null;
  private observer: IntersectionObserver | null = null;
  private animated = new Set<Element>();

  constructor(private readonly renderer: Renderer2) {}

  /**
   * Marks `roots` as loading. `roots[i]` holds the elements of copy `i`
   * (a copy rendered from a template can have several root elements).
   * Synchronous and safe on the server: only classes, styles and attributes.
   */
  paint(roots: Element[][], o: ResolvedSkeletonOptions, extraClasses: string[] = []): void {
    this.clear();
    const classes = [...rootClasses(o), ...extraClasses];
    roots.forEach((els, i) => {
      const vars = copyVars(o, i);
      for (const el of els) {
        const record: AppliedRoot = { el, classes: [], vars: [], attrs: [] };
        // Hydrating server-rendered HTML: what is already there was painted by the server.
        const fromServer = el.hasAttribute(PAINTED_ATTR);
        for (const c of classes) {
          if (!el.classList.contains(c)) this.renderer.addClass(el, c);
          else if (!fromServer) continue;
          record.classes.push(c);
        }
        for (const [name, value] of Object.entries(vars)) {
          this.renderer.setStyle(el, name, value, RendererStyleFlags2.DashCase);
          record.vars.push(name);
        }
        for (const [name, value] of [['aria-busy', 'true'], ['inert', ''], [PAINTED_ATTR, '']] as const) {
          if (!el.hasAttribute(name)) this.renderer.setAttribute(el, name, value);
          else if (!fromServer) continue;
          record.attrs.push(name);
        }
        if (fromServer && el.classList.contains('skx-animate')) this.animated.add(el);
        // Without `lazy`, animate right away (also in server-rendered HTML).
        if (o.animate && !o.lazy) this.setAnimate(el, true);
        else if (this.animated.has(el)) this.setAnimate(el, false);
        this.applied.push(record);
      }
    });
  }

  /** Browser only, after the content is rendered: classifies elements and starts `lazy` tracking. */
  decorate(o: ResolvedSkeletonOptions): void {
    this.undecorate?.();
    this.observer?.disconnect();
    const els = this.applied.map((r) => r.el);
    if (!els.length) return;

    this.undecorate = decorateSubtrees(
      els,
      [
        [validSelector(o.excludeSelector), 'ignore'],
        [validSelector(tagsSelector(o.exceptTags, o.exceptTagGroups)), 'keep'],
      ],
      { fill: o.fillEmpty, dynamic: o.dynamic },
    );

    if (o.animate && o.lazy) {
      if (typeof IntersectionObserver === 'undefined') {
        this.applied.forEach((r) => this.setAnimate(r.el, true));
        return;
      }
      // Wrapper roots are display:contents (no box), so watch their children.
      const watched = new Map<Element, AppliedRoot>();
      for (const r of this.applied) {
        const targets = r.el.classList.contains('skx-wrapper') && r.el.children.length ? Array.from(r.el.children) : [r.el];
        targets.forEach((t) => watched.set(t, r));
      }
      this.observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => {
          const r = watched.get(e.target);
          if (r) this.setAnimate(r.el, e.isIntersecting);
        }),
        { threshold: 0.01 },
      );
      watched.forEach((_, el) => this.observer!.observe(el));
    }
  }

  /** Removes everything paint() and decorate() added. */
  clear(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.undecorate?.();
    this.undecorate = null;
    for (const r of this.applied) {
      r.classes.forEach((c) => this.renderer.removeClass(r.el, c));
      r.vars.forEach((name) => this.renderer.removeStyle(r.el, name, RendererStyleFlags2.DashCase));
      r.attrs.forEach((name) => this.renderer.removeAttribute(r.el, name));
      if (this.animated.has(r.el)) this.renderer.removeClass(r.el, 'skx-animate');
    }
    this.applied = [];
    this.animated.clear();
  }

  private setAnimate(el: Element, on: boolean): void {
    if (on && !this.animated.has(el)) {
      this.renderer.addClass(el, 'skx-animate');
      this.animated.add(el);
    } else if (!on && this.animated.has(el)) {
      this.renderer.removeClass(el, 'skx-animate');
      this.animated.delete(el);
    }
  }
}

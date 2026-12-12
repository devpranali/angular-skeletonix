import {
  afterNextRender, booleanAttribute, computed, DestroyRef, Directive, effect, type EmbeddedViewRef, forwardRef, inject, Injector, input,
  numberAttribute, Renderer2, TemplateRef, untracked, ViewContainerRef,
} from '@angular/core';
import { resolveOptions, SKELETON_OPTIONS, type SkeletonOptions } from './options';
import { SkeletonPainter } from './utils/painter';
import { SKELETON_STATE, type SkeletonState } from './context';

export class SkeletonForContext<T> {
  constructor(
    /** The item, or the placeholder (default `null`) while loading. */
    public $implicit: T | null,
    public index: number,
    /** `true` while this row is a skeleton copy. */
    public loading: boolean,
  ) {}
}

/**
 * Renders a list that shows skeleton rows while loading, without any wrapper
 * element (valid inside <tbody>, <ul>, <select>…):
 *
 *   <tr *skeletonFor="let user of users; loading: isLoading; count: 6">
 *     <td>{{ user?.name }}</td>
 *   </tr>
 *
 * While loading, `count` copies are rendered with `placeholder` (default
 * `null`) as the item; afterwards one row per item. Existing rows are reused,
 * so the DOM is not rebuilt when the data arrives.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- public API: *skeletonFor, like *ngFor
  selector: '[skeletonFor]',
  providers: [{ provide: SKELETON_STATE, useExisting: forwardRef(() => SkeletonForDirective) }],
})
export class SkeletonForDirective<T> implements SkeletonState {
  /** Items to render once loaded (`let item of items`). A single item is also accepted. */
  readonly skeletonForOf = input<readonly T[] | T | null | undefined>(undefined);
  /** Shows `count` skeleton rows while `true`. */
  readonly skeletonForLoading = input(false, { transform: booleanAttribute });
  /** Number of skeleton rows while loading. Default `1`. */
  readonly skeletonForCount = input(1, { transform: numberAttribute });
  /** Item passed to the template while loading. Default `null`. */
  readonly skeletonForPlaceholder = input<T | null>(null);
  /** Skeleton options; defaults come from provideSkeleton(). */
  readonly skeletonForOptions = input<SkeletonOptions | null>(null);

  private readonly template = inject<TemplateRef<SkeletonForContext<T>>>(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  private readonly parent = inject(SKELETON_STATE, { optional: true, skipSelf: true });
  private readonly inherited = inject(SKELETON_OPTIONS, { optional: true });
  private readonly painter = new SkeletonPainter(inject(Renderer2));
  private readonly injector = inject(Injector);
  private views: EmbeddedViewRef<SkeletonForContext<T>>[] = [];

  // Rows are rendered from data (or the placeholder), so everything in them is dynamic:
  // static-content detection only applies when these rows' own options ask for it.
  readonly options = computed(() => ({
    ...resolveOptions(this.inherited, this.skeletonForOptions()),
    dynamic: this.skeletonForOptions()?.dynamic ?? false,
  }));
  readonly active = computed(() => this.skeletonForLoading() || (this.parent?.active() ?? false));
  readonly activeOptions = computed(() => (this.skeletonForLoading() ? this.options() : (this.parent?.activeOptions() ?? null)));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- signature required by Angular
  static ngTemplateContextGuard<T>(_dir: SkeletonForDirective<T>, _ctx: unknown): _ctx is SkeletonForContext<T> {
    return true;
  }

  constructor() {
    effect((onCleanup) => {
      const loading = this.skeletonForLoading();
      const options = this.options();
      const rows: (T | null)[] = loading
        ? Array.from({ length: Math.max(0, Math.floor(this.skeletonForCount() || 0)) }, () => this.skeletonForPlaceholder())
        : toArray(this.skeletonForOf());

      untracked(() => {
        this.painter.clear();
        this.render(rows, loading);
        if (!loading) return;
        const roots = this.views.map((view) => view.rootNodes.filter((n): n is Element => n.nodeType === 1));
        this.painter.paint(roots, options);
        const ref = afterNextRender(() => this.painter.decorate(options), { injector: this.injector });
        onCleanup(() => ref.destroy());
      });
    });
    inject(DestroyRef).onDestroy(() => this.painter.clear());
  }

  /** Reuses existing rows (updating their context) and adds or removes rows at the end. */
  private render(rows: (T | null)[], loading: boolean): void {
    rows.forEach((item, i) => {
      const view = this.views[i];
      if (view) {
        view.context.$implicit = item;
        view.context.index = i;
        view.context.loading = loading;
        view.markForCheck();
      } else {
        this.views.push(this.container.createEmbeddedView(this.template, new SkeletonForContext<T>(item, i, loading)));
      }
    });
    while (this.views.length > rows.length) this.views.pop()!.destroy();
  }
}

function toArray<T>(value: readonly T[] | T | null | undefined): T[] {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? [...value] : [value as T];
}

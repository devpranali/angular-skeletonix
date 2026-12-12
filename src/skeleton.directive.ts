import {
  afterNextRender, booleanAttribute, computed, DestroyRef, Directive, effect, ElementRef, forwardRef, inject, Injector, input,
  Renderer2,
} from '@angular/core';
import { resolveOptions, SKELETON_OPTIONS, type SkeletonOptions } from './options';
import { SkeletonPainter } from './utils/painter';
import { SKELETON_STATE, type SkeletonState } from './context';

/**
 * Turns an element into its own skeleton while loading:
 *
 *   <article class="card" [skeleton]="loading">…</article>
 *   <article [skeleton]="loading" [skeletonOptions]="{ variant: 'pulse', surfaces: 'outlined' }">…</article>
 *
 * Text becomes lines, images and controls become blocks, and the layout is
 * unchanged. When loading turns false everything the directive added is removed.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- public API: [skeleton]
  selector: '[skeleton]',
  exportAs: 'skeleton',
  providers: [{ provide: SKELETON_STATE, useExisting: forwardRef(() => SkeletonDirective) }],
})
export class SkeletonDirective implements SkeletonState {
  /** Shows the skeleton while `true`. */
  readonly skeleton = input(false, { transform: booleanAttribute });
  /** Options for this skeleton; defaults come from provideSkeleton(). */
  readonly skeletonOptions = input<SkeletonOptions | null>(null);

  private readonly parent = inject(SKELETON_STATE, { optional: true, skipSelf: true });
  private readonly inherited = inject(SKELETON_OPTIONS, { optional: true });
  private readonly host: Element = inject(ElementRef).nativeElement;
  private readonly painter = new SkeletonPainter(inject(Renderer2));
  private readonly injector = inject(Injector);

  readonly options = computed(() => resolveOptions(this.inherited, this.skeletonOptions()));
  readonly active = computed(() => this.skeleton() || (this.parent?.active() ?? false));
  readonly activeOptions = computed(() => (this.skeleton() ? this.options() : (this.parent?.activeOptions() ?? null)));

  constructor() {
    effect((onCleanup) => {
      if (!this.skeleton()) {
        this.painter.clear();
        return;
      }
      const options = this.options();
      // Classes and attributes now (also during server rendering)…
      this.painter.paint([[this.host]], options);
      // …and the per-element classification once the content is rendered (browser only).
      const ref = afterNextRender(() => this.painter.decorate(options), { injector: this.injector });
      onCleanup(() => ref.destroy());
    });
    inject(DestroyRef).onDestroy(() => this.painter.clear());
  }
}

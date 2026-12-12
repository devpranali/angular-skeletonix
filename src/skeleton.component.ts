import {
  afterNextRender, booleanAttribute, ChangeDetectionStrategy, Component, computed, DestroyRef, effect, ElementRef, forwardRef, inject,
  Injector, input, Renderer2,
} from '@angular/core';
import type { HtmlTagGroup } from './constants/tags';
import {
  resolveOptions, SKELETON_OPTIONS, type SkeletonColorScheme, type SkeletonOptions, type SkeletonSurfaces, type SkeletonVariant,
} from './options';
import { SkeletonPainter } from './utils/painter';
import { SKELETON_STATE, type SkeletonState } from './context';

/**
 * Wraps any content, including your own components, and shows it as a
 * skeleton while loading. The element itself has no box (display: contents),
 * so the layout is the same as without it.
 *
 *   <skx-skeleton [loading]="loading" variant="pulse">
 *     <app-profile-card [user]="user" />
 *   </skx-skeleton>
 *
 * For lists and table rows use *skeletonFor; for a single element, [skeleton].
 */
@Component({
  selector: 'skx-skeleton',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  providers: [{ provide: SKELETON_STATE, useExisting: forwardRef(() => SkeletonComponent) }],
})
export class SkeletonComponent implements SkeletonState {
  /** Shows the skeleton while `true`. */
  readonly loading = input.required({ transform: booleanAttribute });

  readonly variant = input<SkeletonVariant>();
  readonly animate = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  readonly duration = input<number>();
  readonly baseColor = input<string>();
  readonly highlightColor = input<string>();
  readonly borderRadius = input<string | number>();
  readonly colorScheme = input<SkeletonColorScheme>();
  readonly surfaces = input<SkeletonSurfaces>();
  readonly circle = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  readonly container = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  readonly randomWidth = input<boolean | [number, number]>();
  readonly fillEmpty = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  /** Only draw content still waiting for data (default `true`); static labels and captions stay visible. */
  readonly dynamic = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  readonly stagger = input<boolean | number>();
  readonly lazy = input<boolean | undefined, unknown>(undefined, { transform: optionalBoolean });
  readonly excludeSelector = input<string>();
  readonly exceptTags = input<string[]>();
  readonly exceptTagGroups = input<HtmlTagGroup[]>();

  private readonly parent = inject(SKELETON_STATE, { optional: true, skipSelf: true });
  private readonly inherited = inject(SKELETON_OPTIONS, { optional: true });
  private readonly host: Element = inject(ElementRef).nativeElement;
  private readonly painter = new SkeletonPainter(inject(Renderer2));
  private readonly injector = inject(Injector);

  readonly options = computed(() => {
    const own: SkeletonOptions = {
      variant: this.variant(),
      animate: this.animate(),
      duration: this.duration(),
      baseColor: this.baseColor(),
      highlightColor: this.highlightColor(),
      borderRadius: this.borderRadius(),
      colorScheme: this.colorScheme(),
      surfaces: this.surfaces(),
      circle: this.circle(),
      container: this.container(),
      randomWidth: this.randomWidth(),
      fillEmpty: this.fillEmpty(),
      dynamic: this.dynamic(),
      stagger: this.stagger(),
      lazy: this.lazy(),
      excludeSelector: this.excludeSelector(),
      exceptTags: this.exceptTags(),
      exceptTagGroups: this.exceptTagGroups(),
    };
    return resolveOptions(this.inherited, own);
  });
  readonly active = computed(() => this.loading() || (this.parent?.active() ?? false));
  readonly activeOptions = computed(() => (this.loading() ? this.options() : (this.parent?.activeOptions() ?? null)));

  constructor() {
    effect((onCleanup) => {
      if (!this.loading()) {
        this.painter.clear();
        return;
      }
      const options = this.options();
      this.painter.paint([[this.host]], options, ['skx-wrapper']);
      const ref = afterNextRender(() => this.painter.decorate(options), { injector: this.injector });
      onCleanup(() => ref.destroy());
    });
    inject(DestroyRef).onDestroy(() => this.painter.clear());
  }
}

/** Like booleanAttribute, but keeps `undefined` so the inherited default applies. */
function optionalBoolean(value: unknown): boolean | undefined {
  return value === undefined ? undefined : booleanAttribute(value);
}

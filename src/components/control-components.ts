import {
  afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, effect, ElementRef, inject, Injector, Renderer2,
} from '@angular/core';
import { SkeletonPainter } from '../utils/painter';
import { SKELETON_STATE } from '../context';

// Marker elements recognised by the stylesheet through their tag name and
// data-skeleton attribute. They render as display: contents (no box).

/** Shown exactly as it is while loading. */
@Component({
  selector: 'skx-keep',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-skeleton': 'keep' },
})
export class SkeletonKeep {}

/** Hidden while loading, but keeps its space (no layout shift). */
@Component({
  selector: 'skx-ignore',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-skeleton': 'ignore' },
})
export class SkeletonIgnore {}

/** Each direct child becomes one solid skeleton block. */
@Component({
  selector: 'skx-unite',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-skeleton': 'unite' },
})
export class SkeletonUnite {}

/**
 * Applies the nearest loading skeleton to content rendered elsewhere in the
 * DOM, such as a CDK overlay, dialog or menu attached to document.body. It
 * must be created by an injector below the skeleton (e.g. a component
 * declared inside it). Renders its content unchanged when nothing is loading.
 *
 *   <skx-skeleton-scope><app-menu-items /></skx-skeleton-scope>
 */
@Component({
  selector: 'skx-skeleton-scope',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class SkeletonScope {
  private readonly state = inject(SKELETON_STATE, { optional: true });
  private readonly host: Element = inject(ElementRef).nativeElement;
  private readonly painter = new SkeletonPainter(inject(Renderer2));
  private readonly injector = inject(Injector);

  constructor() {
    effect((onCleanup) => {
      const options = this.state?.activeOptions();
      if (!options) {
        this.painter.clear();
        return;
      }
      this.painter.paint([[this.host]], options, ['skx-wrapper']);
      const ref = afterNextRender(() => this.painter.decorate(options), { injector: this.injector });
      onCleanup(() => ref.destroy());
    });
    inject(DestroyRef).onDestroy(() => this.painter.clear());
  }
}

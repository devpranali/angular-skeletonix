import { computed, inject, InjectionToken, type Signal } from '@angular/core';
import type { ResolvedSkeletonOptions } from './options';

/** Provided by every skeleton to the content inside it. */
export interface SkeletonState {
  /** `true` while this content is inside a loading skeleton. */
  readonly active: Signal<boolean>;
  /** Options of the nearest loading skeleton (used by <skx-skeleton-scope>). */
  readonly activeOptions: Signal<ResolvedSkeletonOptions | null>;
}

export const SKELETON_STATE = new InjectionToken<SkeletonState>('SKELETON_STATE');

/**
 * Tells a component whether it is rendered inside a loading skeleton, like
 * react-skeletonix's useSkeleton(). Call it in an injection context:
 *
 *   readonly loading = injectSkeletonState();
 *   // template: {{ loading() ? 'Placeholder name' : user.name }}
 */
export function injectSkeletonState(): Signal<boolean> {
  const state = inject(SKELETON_STATE, { optional: true });
  return computed(() => state?.active() ?? false);
}

/* Public API of angular-skeletonix. */
import { SkeletonIgnore, SkeletonKeep, SkeletonScope, SkeletonUnite } from './components/control-components';
import { SkeletonForDirective } from './skeleton-for.directive';
import { SkeletonComponent } from './skeleton.component';
import { SkeletonDirective } from './skeleton.directive';

export { SkeletonDirective } from './skeleton.directive';
export { SkeletonComponent } from './skeleton.component';
export { SkeletonForDirective, SkeletonForContext } from './skeleton-for.directive';
export { SkeletonIgnore, SkeletonKeep, SkeletonScope, SkeletonUnite } from './components/control-components';
export { provideSkeleton, SKELETON_OPTIONS, SKELETON_DEFAULTS } from './options';
export type {
  SkeletonOptions, ResolvedSkeletonOptions, SkeletonVariant, SkeletonColorScheme, SkeletonSurfaces,
} from './options';
export { injectSkeletonState, SKELETON_STATE } from './context';
export type { SkeletonState } from './context';
export type { HtmlTagGroup } from './constants/tags';

/** Every directive and component, for `imports: [SKELETON_IMPORTS]`. */
export const SKELETON_IMPORTS = [
  SkeletonDirective,
  SkeletonComponent,
  SkeletonForDirective,
  SkeletonKeep,
  SkeletonIgnore,
  SkeletonUnite,
  SkeletonScope,
] as const;

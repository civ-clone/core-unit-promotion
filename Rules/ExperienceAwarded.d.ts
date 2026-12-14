import Promotion from '../Promotion';
import PromotionCause from '../PromotionCause';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * `unit` was given `xp` experience in place of `Promotion`, granted for `cause` by `source` (or `null`), as a
 *  `GrantPromotion` rule answered. A package
 *  that keeps experience adds it here: this package keeps none, so with no rule the experience is lost.
 */
export declare class ExperienceAwarded extends Rule<
  [
    unit: Unit,
    xp: number,
    cause: PromotionCause,
    Promotion: typeof Promotion,
    source: unknown
  ],
  void
> {}
export default ExperienceAwarded;

import Promotion from '../Promotion';
import PromotionCause from '../PromotionCause';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** Experience to give instead of a promotion. */
export interface ExperienceInstead {
  xp: number;
}
/**
 * What a unit is given instead of `Promotion`: another promotion, `{ xp }` experience, or `null` for nothing.
 *  `undefined` is no answer.
 */
export type GrantAnswer = typeof Promotion | ExperienceInstead | null;
/**
 * Asked by `grantPromotion` before `unit` is granted `Promotion` for `cause`, by `source` if the grant names one (the
 *  building, Wonder or government class that gives it), or `null`. The first rule, in the order rules run,
 *  whose criteria match and whose answer isn't `undefined` decides, and the rules after it aren't run, so a rule's
 *  effect runs only when it is the one that answers. With no answer, `Promotion` is granted.
 *
 * This is how an add-on replaces a game's own promotions without superseding every rule that grants one.
 */
export declare class GrantPromotion extends Rule<
  [
    unit: Unit,
    Promotion: typeof Promotion,
    cause: PromotionCause,
    source: unknown
  ],
  GrantAnswer | undefined
> {}
export default GrantPromotion;

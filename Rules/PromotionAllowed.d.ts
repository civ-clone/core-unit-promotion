import Promotion from '../Promotion';
import Unit from '@civ-clone/core-unit/Unit';
import Rule from '@civ-clone/core-rule/Rule';
/** What a unit needs to take a promotion. */
export interface PromotionRequirements {
  /** The promotion classes (`PromotionClass`) that may take it. Left out, any unit with a class may. */
  classes?: readonly string[];
  /**
   * The promotions it needs first: every entry, where an entry that is a list is met by any one of them. `[CombatI,
   *  [CombatII, GarrisonII]]` is Combat I, and Combat II or Garrison II.
   */
  needs?: readonly (typeof Promotion | readonly (typeof Promotion)[])[];
}
/**
 * Who may choose `Promotion`, and what it needs: the first answer that isn't `undefined`. A promotion with no answer
 *  is never offered as a choice, though it can still be granted. `unit` is the unit choosing, so a rule can answer by
 *  its player (an advance it needs) or the game; `null` when the question is about the promotion in general (a
 *  Civilopedia's page), where a rule answers with what it needs at most.
 */
export declare class PromotionAllowed extends Rule<
  [Promotion: typeof Promotion, unit: Unit | null],
  PromotionRequirements | undefined
> {}
export default PromotionAllowed;

import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * The promotion class of a unit type (`'mounted'`, `'ship'`…), which says which promotions it may take: the first
 *  answer that isn't `undefined`. `null`, or no answer, is no class: the type takes no chosen promotion.
 */
export declare class PromotionClass extends Rule<
  [UnitType: typeof Unit],
  string | null | undefined
> {}
export default PromotionClass;

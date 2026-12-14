import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * The extra steps `unit` heals this turn because of a promotion (a medic's, on its tile): every answer is added (see
 *  `promotionHealingSteps`). A game's healing asks it; one that doesn't ask has no promotion that heals.
 */
export declare class PromotionHealing extends Rule<[unit: Unit], number> {}
export default PromotionHealing;

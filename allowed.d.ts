import { PromotionRequirements } from './Rules/PromotionAllowed';
import { PromotionDependencies } from './promotions';
import Promotion from './Promotion';
import Unit from '@civ-clone/core-unit/Unit';
/** `UnitType`'s promotion class: the first `PromotionClass` answer, or `null` for none. */
export declare const promotionClassOf: (
  UnitType: typeof Unit,
  { ruleRegistry }?: PromotionDependencies
) => string | null;
/**
 * What `PromotionType` needs, for `unit` (or in general, for `null`): the first `PromotionAllowed` answer, or `null`
 *  when it can't be chosen.
 */
export declare const promotionRequirements: (
  PromotionType: typeof Promotion,
  unit?: Unit | null,
  { ruleRegistry }?: PromotionDependencies
) => PromotionRequirements | null;
/**
 * Whether `unit` may choose `PromotionType` now: it can be chosen (`PromotionAllowed`), the unit's type has a class
 *  (`PromotionClass`) it allows, the unit has every promotion it needs, and it hasn't the promotion already. Whether a
 *  level is owed is for whatever keeps experience.
 */
export declare const canChoosePromotion: (
  unit: Unit,
  PromotionType: typeof Promotion,
  dependencies?: PromotionDependencies
) => boolean;
/** `promotions` in the order the `PromotionOrder` rules give: as they are, with none. */
export declare const orderedPromotions: (
  promotions: readonly (typeof Promotion)[],
  { ruleRegistry }?: PromotionDependencies
) => (typeof Promotion)[];

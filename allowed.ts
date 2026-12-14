import {
  PromotionAllowed,
  PromotionRequirements,
} from './Rules/PromotionAllowed';
import { PromotionDependencies, firstAnswer, hasPromotion } from './promotions';
import { instance as ruleRegistryInstance } from '@civ-clone/core-rule/RuleRegistry';
import Promotion from './Promotion';
import PromotionClass from './Rules/PromotionClass';
import PromotionOrder from './Rules/PromotionOrder';
import Unit from '@civ-clone/core-unit/Unit';
import { ordered } from '@civ-clone/core-rule/Order';

/** `UnitType`'s promotion class: the first `PromotionClass` answer, or `null` for none. */
export const promotionClassOf = (
  UnitType: typeof Unit,
  { ruleRegistry = ruleRegistryInstance }: PromotionDependencies = {}
): string | null => firstAnswer(ruleRegistry, PromotionClass, UnitType) ?? null;

/**
 * What `PromotionType` needs, for `unit` (or in general, for `null`): the first `PromotionAllowed` answer, or `null`
 *  when it can't be chosen.
 */
export const promotionRequirements = (
  PromotionType: typeof Promotion,
  unit: Unit | null = null,
  { ruleRegistry = ruleRegistryInstance }: PromotionDependencies = {}
): PromotionRequirements | null =>
  firstAnswer(ruleRegistry, PromotionAllowed, PromotionType, unit) ?? null;

/**
 * Whether `unit` may choose `PromotionType` now: it can be chosen (`PromotionAllowed`), the unit's type has a class
 *  (`PromotionClass`) it allows, the unit has every promotion it needs, and it hasn't the promotion already. Whether a
 *  level is owed is for whatever keeps experience.
 */
export const canChoosePromotion = (
  unit: Unit,
  PromotionType: typeof Promotion,
  dependencies: PromotionDependencies = {}
): boolean => {
  const requirements = promotionRequirements(PromotionType, unit, dependencies),
    unitClass = promotionClassOf(<typeof Unit>unit.constructor, dependencies);

  if (requirements === null || unitClass === null) {
    return false;
  }

  if (
    requirements.classes !== undefined &&
    !requirements.classes.includes(unitClass)
  ) {
    return false;
  }

  if (hasPromotion(unit, PromotionType, dependencies)) {
    return false;
  }

  return (requirements.needs ?? []).every(
    (need: typeof Promotion | readonly (typeof Promotion)[]): boolean =>
      (Array.isArray(need) ? need : [need]).some(
        (Needed: typeof Promotion): boolean =>
          hasPromotion(unit, Needed, dependencies)
      )
  );
};

/** `promotions` in the order the `PromotionOrder` rules give: as they are, with none. */
export const orderedPromotions = (
  promotions: readonly (typeof Promotion)[],
  { ruleRegistry = ruleRegistryInstance }: PromotionDependencies = {}
): (typeof Promotion)[] => ordered(promotions, PromotionOrder, ruleRegistry);

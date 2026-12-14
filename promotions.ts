import {
  ExperienceInstead,
  GrantAnswer,
  GrantPromotion,
} from './Rules/GrantPromotion';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import ExperienceAwarded from './Rules/ExperienceAwarded';
import Promotion from './Promotion';
import PromotionCause from './PromotionCause';
import PromotionsRevoked from './Rules/PromotionsRevoked';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';

/** The registries the helpers read: the game's (`game.rules`, `game.unitImprovements`), or the shared instances. */
export interface PromotionDependencies {
  ruleRegistry?: RuleRegistry;
  unitImprovementRegistry?: UnitImprovementRegistry;
}

/** What `grantPromotion` did: the promotion it registered, the experience it gave instead, or `null` for nothing. */
export type GrantResult = Promotion | ExperienceInstead | null;

/**
 * Which of a unit's promotions `revokePromotions` takes: `'all'`, `'none'`, those of a class (or of any of a list of
 *  classes), or those a filter picks.
 */
export type RevokedPromotions =
  | 'all'
  | 'none'
  | typeof Promotion
  | readonly (typeof Promotion)[]
  | ((promotion: Promotion) => boolean);

const isPromotionClass = (value: unknown): value is typeof Promotion =>
  typeof value === 'function' &&
  (value === Promotion || value.prototype instanceof Promotion);

/**
 * The first answer that isn't `undefined` from `RuleType`'s rules, in the order they run, running no rule after it.
 *  `undefined` with none.
 */
export const firstAnswer = <RuleType extends Rule>(
  ruleRegistry: RuleRegistry,
  RuleType: new (...args: any[]) => RuleType,
  ...args: RuleType extends Rule<infer A, any> ? A : never
): (RuleType extends Rule<any[], infer R> ? R : never) | undefined => {
  const rules = ruleRegistry.get(RuleType);

  for (let index = 0; index < rules.length; index++) {
    if (!rules[index].validate(...args)) {
      continue;
    }

    const answer = rules[index].process(...args);

    if (answer !== undefined) {
      return answer;
    }
  }

  return undefined;
};

/** `unit`'s promotions, in the order they were registered. */
export const promotionsOf = (
  unit: Unit,
  {
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionDependencies = {}
): Promotion[] =>
  unitImprovementRegistry
    .getByUnit(unit)
    .filter(
      (improvement: UnitImprovement): improvement is Promotion =>
        improvement instanceof Promotion
    );

/** Whether `unit` has a promotion of class `PromotionType`: any promotion, by default. */
export const hasPromotion = (
  unit: Unit,
  PromotionType: typeof Promotion = Promotion,
  {
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionDependencies = {}
): boolean =>
  unitImprovementRegistry
    .getByUnit(unit)
    .some(
      (improvement: UnitImprovement): boolean =>
        improvement instanceof PromotionType
    );

/** How many promotions `unit` has: 0 for none. */
export const promotionLevel = (
  unit: Unit,
  dependencies: PromotionDependencies = {}
): number => promotionsOf(unit, dependencies).length;

/**
 * Grants `unit` the promotion `PromotionType` for `cause`, unless a `GrantPromotion` rule answers otherwise (the first
 *  answer wins):
 *
 * - another promotion class: that is granted instead (and not asked about again);
 * - `{ xp }`: `ExperienceAwarded` is processed with it, for a package that keeps experience, and nothing is granted;
 * - `null`: nothing is granted.
 *
 * With no answer, `PromotionType` is granted, as a game did before it asked: a new instance is registered, whether or
 *  not the unit already has one. A game with no `GrantPromotion` rule runs no rule here.
 */
export const grantPromotion = (
  unit: Unit,
  PromotionType: typeof Promotion,
  cause: PromotionCause,
  {
    ruleRegistry = ruleRegistryInstance,
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionDependencies = {}
): GrantResult => {
  const answer: GrantAnswer | undefined = firstAnswer(
    ruleRegistry,
    GrantPromotion,
    unit,
    PromotionType,
    cause
  );

  if (answer === null) {
    return null;
  }

  if (answer !== undefined && !isPromotionClass(answer)) {
    if (typeof answer.xp !== 'number' || !Number.isFinite(answer.xp)) {
      throw new TypeError(
        `GrantPromotion: an answer is a Promotion class, { xp: number } or null, not ${JSON.stringify(
          answer
        )}.`
      );
    }

    ruleRegistry.process(ExperienceAwarded, unit, answer.xp, cause);

    return { xp: answer.xp };
  }

  const promotion = new (answer ?? PromotionType)(unit);

  unitImprovementRegistry.register(promotion);

  return promotion;
};

/**
 * Takes `which` of `unit`'s promotions from it (all of them, by default), and processes `PromotionsRevoked` with what
 *  was taken, even when that was nothing. `'none'` takes nothing and runs no rule. Returns what was taken.
 */
export const revokePromotions = (
  unit: Unit,
  which: RevokedPromotions = 'all',
  {
    ruleRegistry = ruleRegistryInstance,
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionDependencies = {}
): Promotion[] => {
  if (which === 'none') {
    return [];
  }

  const everything = which === 'all' || which === Promotion,
    picks = (promotion: Promotion): boolean =>
      everything
        ? true
        : isPromotionClass(which)
        ? promotion instanceof which
        : Array.isArray(which)
        ? which.some(
            (PromotionType: typeof Promotion): boolean =>
              promotion instanceof PromotionType
          )
        : (which as (promotion: Promotion) => boolean)(promotion),
    revoked = promotionsOf(unit, { unitImprovementRegistry }).filter(picks);

  revoked.forEach((promotion: Promotion): void =>
    unitImprovementRegistry.unregister(promotion)
  );

  ruleRegistry.process(PromotionsRevoked, unit, revoked, everything);

  return revoked;
};

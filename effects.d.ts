import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import { DescribedValue } from '@civ-clone/core-rule/Description';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import Promotion from './Promotion';
import PromotionHealing from './Rules/PromotionHealing';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import YieldValue from '@civ-clone/core-yield/Yield';
export interface PromotionEffectDependencies {
  ruleRegistry?: RuleRegistry;
  unitImprovementRegistry?: UnitImprovementRegistry;
  unitRegistry?: UnitRegistry;
}
/** What every effect builder takes: the rule's id (none, without), and the promotion whose effect it is. */
export interface PromotionEffectOptions {
  id?: string;
  Promotion: typeof Promotion;
}
/** The value of `YieldType` that `UnitType` has before anything changes it (`BaseYield`). */
export declare const baseValue: (
  UnitType: typeof Unit,
  YieldType: typeof YieldValue,
  ruleRegistry?: RuleRegistry
) => number;
export interface PromotionYieldOptions extends PromotionEffectOptions {
  /** The share of the unit type's base value added: 0.5 is half as much again. */
  share: number;
  Yield: typeof YieldValue;
}
/**
 * A unit `Yield` rule: a unit with `Promotion` always has `share` of its type's base `Yield` (`BaseYield`) added, named
 *  after the promotion's class, as a veteran's +50% attack is. Described as `{ type: 'promotion_yield', subject:
 *  Promotion, yield, value: share, of: 'base' }`.
 */
export declare const promotionYield: (
  {
    id,
    Promotion: PromotionType,
    share,
    Yield: YieldType,
  }: PromotionYieldOptions,
  { ruleRegistry, unitImprovementRegistry }?: PromotionEffectDependencies
) => UnitYield;
export interface PromotionFlatYieldOptions extends PromotionEffectOptions {
  /** The amount added, whatever the unit type's base value: 1 is one more. */
  value: number;
  Yield: typeof YieldValue;
}
/**
 * A unit `Yield` rule: a unit with `Promotion` always has `value` more `Yield`, named after the promotion's class, such
 *  as a sentry's +1 sight. Described as `{ type: 'promotion_yield_flat', subject: Promotion, yield, value }`.
 */
export declare const promotionFlatYield: (
  {
    id,
    Promotion: PromotionType,
    value,
    Yield: YieldType,
  }: PromotionFlatYieldOptions,
  { unitImprovementRegistry }?: PromotionEffectDependencies
) => UnitYield;
export interface PromotionStrengthOptions extends PromotionEffectOptions {
  /** The share of the unit type's base attack or defence added. */
  share: number;
  /** Whether it is the unit's attack, when it attacks, or its defence, when it defends. */
  side: 'attack' | 'defence';
  /** When it applies, given the unit with the promotion and the other side. Always, without. */
  when?: (unit: Unit, other: Unit) => boolean;
  /**
   * What the description adds to say when it applies, such as `{ against: [Naval] }` or `{ on: [Hills, Forest] }`.
   *  Use fields a reader can word: `on` and `attackingOnto` (terrain classes), `against` (unit classes), and `inCity`
   *  or `attackingCity` (`true`). A string is part of the wording's key, so it needs wording of its own.
   */
  describe?: {
    [field: string]: DescribedValue | undefined;
  };
}
/**
 * A `Strength` rule (core-unit): in a battle, a unit with `Promotion` on the given `side` has `share` of its type's
 *  base attack or defence added when `when` says so. It is a share of the base value, not of the running total, so it
 *  is the same whatever order the `Strength` rules run in. Described as `{ type: 'promotion_strength', subject:
 *  Promotion, yield: Attack or Defence, value: share, of: 'base', ...describe }`.
 */
export declare const promotionStrength: (
  {
    id,
    Promotion: PromotionType,
    share,
    side,
    when,
    describe,
  }: PromotionStrengthOptions,
  { ruleRegistry, unitImprovementRegistry }?: PromotionEffectDependencies
) => Strength;
export interface PromotionMovesOptions extends PromotionEffectOptions {
  /** The moves added. */
  moves: number;
}
/**
 * A unit `Yield` rule: a unit with `Promotion` has `moves` more `Movement`. Described as `{ type: 'unit_movement',
 *  subject: Promotion, value: moves }`.
 */
export declare const promotionMoves: (
  { id, Promotion: PromotionType, moves }: PromotionMovesOptions,
  { unitImprovementRegistry }?: PromotionEffectDependencies
) => UnitYield;
export interface PromotionHealOptions extends PromotionEffectOptions {
  /** The extra steps of healing a turn. */
  steps: number;
}
/**
 * A `PromotionHealing` rule: a unit heals `steps` more a turn while one of its player's units on its tile (itself
 *  included) has `Promotion`, as a medic's do. It only matters in a game whose healing asks `PromotionHealing`, so
 *  offer such a promotion only where `hasHealing` holds. Described as `{ type: 'promotion_heal', subject: Promotion,
 *  value: steps }`.
 */
export declare const promotionHeal: (
  { id, Promotion: PromotionType, steps }: PromotionHealOptions,
  { unitImprovementRegistry, unitRegistry }?: PromotionEffectDependencies
) => PromotionHealing;
/** The extra steps `unit` heals this turn for promotions: every `PromotionHealing` answer, added. */
export declare const promotionHealingSteps: (
  unit: Unit,
  ruleRegistry?: RuleRegistry
) => number;

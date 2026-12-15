import { Attack, Defence, Movement } from '@civ-clone/core-unit/Yields';
import {
  BaseYield,
  Yield as UnitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import {
  DescribedValue,
  EffectDescription,
} from '@civ-clone/core-rule/Description';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitImprovementRegistry,
  instance as unitImprovementRegistryInstance,
} from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Promotion from './Promotion';
import PromotionHealing from './Rules/PromotionHealing';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import YieldValue from '@civ-clone/core-yield/Yield';
import { hasPromotion } from './promotions';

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

const ids = (id?: string): string[] => (id === undefined ? [] : [id]);

/** The value of `YieldType` that `UnitType` has before anything changes it (`BaseYield`). */
export const baseValue = (
  UnitType: typeof Unit,
  YieldType: typeof YieldValue,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): number => {
  const baseYield = new YieldType();

  ruleRegistry.process(BaseYield, UnitType, baseYield);

  return baseYield.value();
};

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
export const promotionYield = (
  {
    id,
    Promotion: PromotionType,
    share,
    Yield: YieldType,
  }: PromotionYieldOptions,
  {
    ruleRegistry = ruleRegistryInstance,
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionEffectDependencies = {}
): UnitYield =>
  new UnitYield(
    ...ids(id),
    new Criterion(
      (unit: Unit, unitYield: YieldValue): boolean =>
        unitYield instanceof YieldType
    ),
    new Criterion((unit: Unit): boolean =>
      hasPromotion(unit, PromotionType, { unitImprovementRegistry })
    ),
    new Effect((unit: Unit, unitYield: YieldValue): void => {
      unitYield.add(
        baseValue(<typeof Unit>unit.constructor, YieldType, ruleRegistry) *
          share,
        PromotionType.name
      );
    }),
    new Description({
      type: 'promotion_yield',
      subject: PromotionType,
      yield: YieldType,
      value: share,
      of: 'base',
    })
  );

export interface PromotionFlatYieldOptions extends PromotionEffectOptions {
  /** The amount added, whatever the unit type's base value: 1 is one more. */
  value: number;
  Yield: typeof YieldValue;
}

/**
 * A unit `Yield` rule: a unit with `Promotion` always has `value` more `Yield`, named after the promotion's class, such
 *  as a sentry's +1 sight. Described as `{ type: 'promotion_yield_flat', subject: Promotion, yield, value }`.
 */
export const promotionFlatYield = (
  {
    id,
    Promotion: PromotionType,
    value,
    Yield: YieldType,
  }: PromotionFlatYieldOptions,
  {
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionEffectDependencies = {}
): UnitYield =>
  new UnitYield(
    ...ids(id),
    new Criterion(
      (unit: Unit, unitYield: YieldValue): boolean =>
        unitYield instanceof YieldType
    ),
    new Criterion((unit: Unit): boolean =>
      hasPromotion(unit, PromotionType, { unitImprovementRegistry })
    ),
    new Effect((unit: Unit, unitYield: YieldValue): void => {
      unitYield.add(value, PromotionType.name);
    }),
    new Description({
      type: 'promotion_yield_flat',
      subject: PromotionType,
      yield: YieldType,
      value,
    })
  );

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
  describe?: { [field: string]: DescribedValue | undefined };
}

/**
 * A `Strength` rule (core-unit): in a battle, a unit with `Promotion` on the given `side` has `share` of its type's
 *  base attack or defence added when `when` says so. It is a share of the base value, not of the running total, so it
 *  is the same whatever order the `Strength` rules run in. Described as `{ type: 'promotion_strength', subject:
 *  Promotion, yield: Attack or Defence, value: share, of: 'base', ...describe }`.
 */
export const promotionStrength = (
  {
    id,
    Promotion: PromotionType,
    share,
    side,
    when = () => true,
    describe = {},
  }: PromotionStrengthOptions,
  {
    ruleRegistry = ruleRegistryInstance,
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionEffectDependencies = {}
): Strength => {
  const YieldType = side === 'attack' ? Attack : Defence,
    sides = (attacker: Unit, defender: Unit): [Unit, Unit] =>
      side === 'attack' ? [attacker, defender] : [defender, attacker];

  return new Strength(
    ...ids(id),
    new Criterion((attacker: Unit, defender: Unit): boolean => {
      const [unit, other] = sides(attacker, defender);

      return (
        hasPromotion(unit, PromotionType, { unitImprovementRegistry }) &&
        when(unit, other)
      );
    }),
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void => {
        const [unit] = sides(attacker, defender);

        (side === 'attack' ? attack : defence).add(
          baseValue(<typeof Unit>unit.constructor, YieldType, ruleRegistry) *
            share,
          PromotionType.name
        );
      }
    ),
    new Description({
      ...describe,
      type: 'promotion_strength',
      subject: PromotionType,
      yield: YieldType,
      value: share,
      of: 'base',
    } as EffectDescription)
  );
};

export interface PromotionMovesOptions extends PromotionEffectOptions {
  /** The moves added. */
  moves: number;
}

/**
 * A unit `Yield` rule: a unit with `Promotion` has `moves` more `Movement`. Described as `{ type: 'unit_movement',
 *  subject: Promotion, value: moves }`.
 */
export const promotionMoves = (
  { id, Promotion: PromotionType, moves }: PromotionMovesOptions,
  {
    unitImprovementRegistry = unitImprovementRegistryInstance,
  }: PromotionEffectDependencies = {}
): UnitYield =>
  new UnitYield(
    ...ids(id),
    new Criterion(
      (unit: Unit, unitYield: YieldValue): boolean =>
        unitYield instanceof Movement
    ),
    new Criterion((unit: Unit): boolean =>
      hasPromotion(unit, PromotionType, { unitImprovementRegistry })
    ),
    new Effect((unit: Unit, unitYield: YieldValue): void =>
      unitYield.add(moves, PromotionType.name)
    ),
    new Description({
      type: 'unit_movement',
      subject: PromotionType,
      value: moves,
    })
  );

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
export const promotionHeal = (
  { id, Promotion: PromotionType, steps }: PromotionHealOptions,
  {
    unitImprovementRegistry = unitImprovementRegistryInstance,
    unitRegistry = unitRegistryInstance,
  }: PromotionEffectDependencies = {}
): PromotionHealing =>
  new PromotionHealing(
    ...ids(id),
    new Criterion((unit: Unit): boolean =>
      unitRegistry
        .getByTile(unit.tile())
        .some(
          (other: Unit): boolean =>
            other.player() === unit.player() &&
            !other.destroyed() &&
            hasPromotion(other, PromotionType, { unitImprovementRegistry })
        )
    ),
    new Effect((): number => steps),
    new Description({
      type: 'promotion_heal',
      subject: PromotionType,
      value: steps,
    })
  );

/** The extra steps `unit` heals this turn for promotions: every `PromotionHealing` answer, added. */
export const promotionHealingSteps = (
  unit: Unit,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): number =>
  ruleRegistry
    .process(PromotionHealing, unit)
    .reduce(
      (total: number, steps: number | void): number =>
        total + (typeof steps === 'number' ? steps : 0),
      0
    );

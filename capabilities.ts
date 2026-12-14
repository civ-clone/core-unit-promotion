import Rule from '@civ-clone/core-rule/Rule';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import { HitPoints } from '@civ-clone/core-unit/Yields';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import { baseValue } from './effects';

/** What the capability checks read of a game: its rules, and the unit types it can build (core-game's `Game`). */
export interface CapabilityGame {
  rules: RuleRegistry;
  availableCityBuildItems?: { entries(): unknown[] };
}

/** The description a healing rule carries, so that `hasHealing` finds it. */
export const HEALS_UNITS = 'heals_units';

const unitTypesOf = (game: CapabilityGame): (typeof Unit)[] =>
  (game.availableCityBuildItems?.entries() ?? []).filter(
    (item: unknown): item is typeof Unit =>
      typeof item === 'function' && item.prototype instanceof Unit
  );

/**
 * Whether units in `game` have hit points: a `CombatResolver` rule is registered (battles are fought in rounds), or a
 *  unit type has a base `HitPoints` above 0. The types are `unitTypes`, or those the game can build. Ask once the
 *  game's rules are registered: the answer doesn't change after that.
 */
export const hasHitPoints = (
  game: CapabilityGame,
  unitTypes: readonly (typeof Unit)[] = unitTypesOf(game)
): boolean =>
  game.rules.get(CombatResolver).length > 0 ||
  unitTypes.some(
    (UnitType: typeof Unit): boolean =>
      baseValue(UnitType, HitPoints, game.rules) > 0
  );

/**
 * Whether `game` heals its units: an enabled rule describes healing (a `Description` of type `heals_units`), as
 *  base-unit-healing's `healingRules` do. Ask once the game's rules are registered.
 */
export const hasHealing = (game: CapabilityGame): boolean =>
  game.rules
    .entries()
    .some(
      (rule: Rule): boolean =>
        rule.enabled() &&
        (
          (
            rule as { descriptions?: () => { type: string }[] }
          ).descriptions?.() ?? []
        ).some(({ type }): boolean => type === HEALS_UNITS)
    );

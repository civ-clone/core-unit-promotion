import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** What the capability checks read of a game: its rules, and the unit types it can build (core-game's `Game`). */
export interface CapabilityGame {
  rules: RuleRegistry;
  availableCityBuildItems?: {
    entries(): unknown[];
  };
}
/** The description a healing rule carries, so that `hasHealing` finds it. */
export declare const HEALS_UNITS = 'heals_units';
/**
 * Whether units in `game` have hit points: a `CombatResolver` rule is registered (battles are fought in rounds), or a
 *  unit type has a base `HitPoints` above 0. The types are `unitTypes`, or those the game can build. Ask once the
 *  game's rules are registered: the answer doesn't change after that.
 */
export declare const hasHitPoints: (
  game: CapabilityGame,
  unitTypes?: readonly (typeof Unit)[]
) => boolean;
/**
 * Whether `game` heals its units: an enabled rule describes healing (a `Description` of type `heals_units`), as
 *  base-unit-healing's `healingRules` do. Ask once the game's rules are registered.
 */
export declare const hasHealing: (game: CapabilityGame) => boolean;

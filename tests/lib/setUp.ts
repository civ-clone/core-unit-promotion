import { Attack, Defence, Movement } from '@civ-clone/core-unit/Yields';
import {
  BaseYield,
  Yield as YieldRule,
} from '@civ-clone/core-unit/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovementRegistry from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import World from '@civ-clone/core-world/World';
import YieldValue from '@civ-clone/core-yield/Yield';

/** A unit type with attack 4, defence 2 and movement 1 as its base values. */
export class Swordsman extends Unit {}

const base: [typeof YieldValue, number][] = [
  [Attack, 4],
  [Defence, 2],
  [Movement, 1],
];

export const setUp = () => {
  const ruleRegistry = new RuleRegistry(),
    unitRegistry = new UnitRegistry(),
    unitImprovementRegistry = new UnitImprovementRegistry(),
    world = new World(new Generator(2, 1)),
    tile = new Tile(0, 0, new Terrain(), world),
    other = new Tile(1, 0, new Terrain(), world),
    player = new Player(),
    unit = (
      at: Tile = tile,
      owner: Player = player,
      Type: typeof Unit = Swordsman
    ): Unit => {
      const created = new Type(null, owner, at, ruleRegistry);

      unitRegistry.register(created);

      return created;
    };

  ruleRegistry.register(
    ...base.flatMap(([YieldType, value]) => [
      new BaseYield(
        new Criterion(
          (UnitType: typeof Unit, unitYield: YieldValue): boolean =>
            UnitType === Swordsman && unitYield instanceof YieldType
        ),
        new Effect((UnitType: typeof Unit, unitYield: YieldValue): void =>
          unitYield.set(value)
        )
      ),
      new YieldRule(
        new Criterion(
          (created: Unit, unitYield: YieldValue): boolean =>
            created instanceof Swordsman && unitYield instanceof YieldType
        ),
        new Effect((created: Unit, unitYield: YieldValue): void =>
          unitYield.set(value)
        )
      ),
    ])
  );

  return {
    dependencies: { ruleRegistry, unitImprovementRegistry, unitRegistry },
    other,
    player,
    ruleRegistry,
    tile,
    unit,
    unitImprovementRegistry,
    unitRegistry,
  };
};

export default setUp;

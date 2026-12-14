import { HEALS_UNITS, hasHealing, hasHitPoints } from '../capabilities';
import { BaseYield } from '@civ-clone/core-unit/Rules/Yield';
import CombatResolver from '@civ-clone/core-unit/Rules/CombatResolver';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { HitPoints } from '@civ-clone/core-unit/Yields';
import Rule from '@civ-clone/core-rule/Rule';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Unit from '@civ-clone/core-unit/Unit';
import YieldValue from '@civ-clone/core-yield/Yield';
import { expect } from 'chai';

class Warrior extends Unit {}
class Helicopter extends Unit {}
class Wonder {}
class Heals extends Rule<[], void> {}

const items = (...entries: unknown[]) => ({ entries: () => entries });

describe('hasHitPoints', (): void => {
  it('is false for a game with neither a resolver nor hit points', (): void => {
    const rules = new RuleRegistry();

    expect(
      hasHitPoints({ rules, availableCityBuildItems: items(Warrior, Wonder) })
    ).to.false;
    expect(hasHitPoints({ rules })).to.false;
  });

  it('is true with a CombatResolver rule', (): void => {
    const rules = new RuleRegistry();

    rules.register(new CombatResolver());

    expect(hasHitPoints({ rules })).to.true;
  });

  it('is true when a unit type the game builds has hit points', (): void => {
    const rules = new RuleRegistry();

    rules.register(
      new BaseYield(
        new Criterion(
          (UnitType: typeof Unit, unitYield: YieldValue): boolean =>
            UnitType === Helicopter && unitYield instanceof HitPoints
        ),
        new Effect((UnitType: typeof Unit, unitYield: YieldValue): void =>
          unitYield.set(20)
        )
      )
    );

    expect(
      hasHitPoints({ rules, availableCityBuildItems: items(Warrior, Wonder) })
    ).to.false;
    expect(
      hasHitPoints({
        rules,
        availableCityBuildItems: items(Warrior, Helicopter),
      })
    ).to.true;
    expect(hasHitPoints({ rules }, [Helicopter])).to.true;
  });
});

describe('hasHealing', (): void => {
  it('is true while an enabled rule describes healing units', (): void => {
    const rules = new RuleRegistry(),
      healing = new Heals(new Description({ type: HEALS_UNITS }));

    expect(hasHealing({ rules })).to.false;

    rules.register(
      new Heals(),
      new Heals(new Description({ type: 'heals_nearby' }))
    );

    expect(hasHealing({ rules })).to.false;

    rules.register(healing);

    expect(hasHealing({ rules })).to.true;

    healing.disable();

    expect(hasHealing({ rules })).to.false;
  });
});

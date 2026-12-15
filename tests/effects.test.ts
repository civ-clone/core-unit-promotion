import {
  Attack,
  Defence,
  Movement,
  Visibility,
} from '@civ-clone/core-unit/Yields';
import {
  promotionFlatYield,
  promotionHeal,
  promotionHealingSteps,
  promotionMoves,
  promotionStrength,
  promotionYield,
} from '../effects';
import Player from '@civ-clone/core-player/Player';
import Promotion from '../Promotion';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import { expect } from 'chai';
import setUp from './lib/setUp';

class Veteran extends Promotion {}
class PikeLine extends Promotion {}
class Mobility extends Promotion {}
class Medic extends Promotion {}
class Sentry extends Promotion {}
class Mounted extends Unit {}

describe('promotionYield', (): void => {
  it("adds a share of the type's base value, named for the promotion, only with the promotion", (): void => {
    const { dependencies, ruleRegistry, unit, unitImprovementRegistry } =
        setUp(),
      swordsman = unit(),
      rule = promotionYield(
        {
          id: 'test:veteran/attack',
          Promotion: Veteran,
          share: 0.5,
          Yield: Attack,
        },
        dependencies
      );

    ruleRegistry.register(rule);

    expect(rule).to.instanceof(UnitYield);
    expect(rule.constructor).to.equal(UnitYield);
    expect(rule.id()).to.equal('test:veteran/attack');

    const [before] = swordsman.yield(new Attack());

    expect(before.value()).to.equal(4);

    unitImprovementRegistry.register(new Veteran(swordsman));

    const [attack, defence] = swordsman.yield(new Attack(), new Defence());

    expect(attack.value()).to.equal(6);
    expect(attack.values().map(([, provider]) => provider)).to.include(
      'Veteran'
    );
    expect(defence.value()).to.equal(2);
  });

  it('has no id without one, and describes itself', (): void => {
    const rule = promotionYield({
      Promotion: Veteran,
      share: 0.5,
      Yield: Defence,
    });

    expect(rule.id()).to.null;
    expect(rule.descriptions()).to.eql([
      {
        type: 'promotion_yield',
        subject: Veteran,
        yield: Defence,
        value: 0.5,
        of: 'base',
      },
    ]);
  });
});

describe('promotionFlatYield', (): void => {
  it('adds a flat amount, named for the promotion, only with the promotion, whatever the base value', (): void => {
    const { dependencies, ruleRegistry, unit, unitImprovementRegistry } =
        setUp(),
      lookout = unit(),
      rule = promotionFlatYield(
        {
          id: 'test:sentry/visibility',
          Promotion: Sentry,
          value: 1,
          Yield: Visibility,
        },
        dependencies
      );

    ruleRegistry.register(rule);

    expect(rule).to.instanceof(UnitYield);
    expect(rule.id()).to.equal('test:sentry/visibility');

    const [before, attackBefore] = lookout.yield(
      new Visibility(),
      new Attack()
    );

    unitImprovementRegistry.register(new Sentry(lookout));

    const [after, attackAfter] = lookout.yield(new Visibility(), new Attack());

    expect(after.value()).to.equal(before.value() + 1);
    expect(after.values().map(([, provider]) => provider)).to.include('Sentry');
    expect(attackAfter.value()).to.equal(attackBefore.value());
  });

  it('describes itself', (): void => {
    expect(
      promotionFlatYield({
        Promotion: Sentry,
        value: 1,
        Yield: Visibility,
      }).descriptions()
    ).to.eql([
      {
        type: 'promotion_yield_flat',
        subject: Sentry,
        yield: Visibility,
        value: 1,
      },
    ]);
  });
});

describe('promotionStrength', (): void => {
  const battle = (state: ReturnType<typeof setUp>) => {
    const attacker = state.unit(state.other, new Player()),
      defender = state.unit(),
      fight = (): [number, number] => {
        const attack = new Attack(4),
          defence = new Defence(2);

        state.ruleRegistry.process(
          Strength,
          attacker,
          defender,
          attack,
          defence
        );

        return [attack.value(), defence.value()];
      };

    return { attacker, defender, fight };
  };

  it("adds a share of the defender's base defence when it applies", (): void => {
    const state = setUp(),
      { attacker, defender, fight } = battle(state),
      against: Unit[] = [];

    state.ruleRegistry.register(
      promotionStrength(
        {
          id: 'test:pike-line',
          Promotion: PikeLine,
          share: 0.5,
          side: 'defence',
          when: (unit: Unit, other: Unit): boolean => {
            against.push(other);

            return true;
          },
        },
        state.dependencies
      )
    );

    expect(fight()).to.eql([4, 2]);

    state.unitImprovementRegistry.register(new PikeLine(defender));

    expect(fight()).to.eql([4, 3]);
    expect(against).to.eql([attacker]);
  });

  it("doesn't apply when `when` says no, or to the other side", (): void => {
    const state = setUp(),
      { attacker, defender, fight } = battle(state);

    state.ruleRegistry.register(
      promotionStrength(
        {
          Promotion: PikeLine,
          share: 0.5,
          side: 'defence',
          when: (): boolean => false,
        },
        state.dependencies
      ),
      promotionStrength(
        { Promotion: Veteran, share: 0.25, side: 'attack' },
        state.dependencies
      )
    );

    state.unitImprovementRegistry.register(
      new PikeLine(defender),
      new Veteran(defender)
    );

    expect(fight()).to.eql([4, 2]);

    state.unitImprovementRegistry.register(new Veteran(attacker));

    // A quarter of the attacker's base attack of 4.
    expect(fight()).to.eql([5, 2]);
  });

  it("adds to the attacker's attack, and `when` sees the defender", (): void => {
    const state = setUp(),
      { attacker, defender, fight } = battle(state),
      seen: [Unit, Unit][] = [];

    state.ruleRegistry.register(
      promotionStrength(
        {
          Promotion: PikeLine,
          share: 0.5,
          side: 'attack',
          when: (unit: Unit, other: Unit): boolean => {
            seen.push([unit, other]);

            return other === defender;
          },
        },
        state.dependencies
      )
    );

    state.unitImprovementRegistry.register(new PikeLine(attacker));

    // Half the attacker's base attack of 4, on the 4 it fights at.
    expect(fight()).to.eql([6, 2]);
    expect(seen).to.eql([[attacker, defender]]);
  });

  it('describes itself, with what the caller adds', (): void => {
    expect(
      promotionStrength({
        Promotion: PikeLine,
        share: 0.5,
        side: 'defence',
        describe: { against: [Mounted] },
      }).descriptions()
    ).to.eql([
      {
        against: [Mounted],
        type: 'promotion_strength',
        subject: PikeLine,
        yield: Defence,
        value: 0.5,
        of: 'base',
      },
    ]);
  });
});

describe('promotionMoves', (): void => {
  it('adds moves with the promotion', (): void => {
    const { dependencies, ruleRegistry, unit, unitImprovementRegistry } =
        setUp(),
      swordsman = unit(),
      rule = promotionMoves(
        { id: 'test:mobility', Promotion: Mobility, moves: 1 },
        dependencies
      );

    ruleRegistry.register(rule);

    expect(swordsman.yield(new Movement())[0].value()).to.equal(1);

    unitImprovementRegistry.register(new Mobility(swordsman));

    expect(swordsman.yield(new Movement())[0].value()).to.equal(2);
    expect(rule.descriptions()).to.eql([
      { type: 'unit_movement', subject: Mobility, value: 1 },
    ]);
  });
});

describe('promotionHeal', (): void => {
  it("heals units of the medic's player on its tile more, and no others", (): void => {
    const { dependencies, other, ruleRegistry, unit, unitImprovementRegistry } =
        setUp(),
      medic = unit(),
      beside = unit(),
      elsewhere = unit(other),
      enemy = unit(undefined, new Player());

    ruleRegistry.register(
      promotionHeal({ Promotion: Medic, steps: 1 }, dependencies),
      promotionHeal({ Promotion: Medic, steps: 1 }, dependencies)
    );

    expect(promotionHealingSteps(beside, ruleRegistry)).to.equal(0);

    unitImprovementRegistry.register(new Medic(medic));

    expect(promotionHealingSteps(medic, ruleRegistry)).to.equal(2);
    expect(promotionHealingSteps(beside, ruleRegistry)).to.equal(2);
    expect(promotionHealingSteps(elsewhere, ruleRegistry)).to.equal(0);
    expect(promotionHealingSteps(enemy, ruleRegistry)).to.equal(0);
  });

  it('describes itself', (): void => {
    expect(promotionHeal({ Promotion: Medic, steps: 1 }).descriptions()).to.eql(
      [{ type: 'promotion_heal', subject: Medic, value: 1 }]
    );
  });
});

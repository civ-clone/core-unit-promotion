import { ExperienceAwarded, GrantPromotion, PromotionsRevoked } from '../Rules';
import {
  grantPromotion,
  hasPromotion,
  promotionLevel,
  promotionsOf,
  revokePromotions,
} from '../promotions';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Promotion from '../Promotion';
import PromotionCause from '../PromotionCause';
import Unit from '@civ-clone/core-unit/Unit';
import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';
import { expect } from 'chai';
import setUp from './lib/setUp';

class Veteran extends Promotion {}
class CombatI extends Promotion {}
class CombatII extends Promotion {}
class Fortified extends UnitImprovement {}
class Barracks {}

describe('promotionsOf, hasPromotion and promotionLevel', (): void => {
  it('see only promotions, in the order they were registered', (): void => {
    const { dependencies, unit, unitImprovementRegistry } = setUp(),
      swordsman = unit(),
      fortified = new Fortified(swordsman),
      veteran = new Veteran(swordsman),
      combat = new CombatI(swordsman);

    expect(promotionsOf(swordsman, dependencies)).to.eql([]);
    expect(hasPromotion(swordsman, Promotion, dependencies)).to.false;
    expect(promotionLevel(swordsman, dependencies)).to.equal(0);

    unitImprovementRegistry.register(fortified, veteran, combat);

    expect(promotionsOf(swordsman, dependencies)).to.eql([veteran, combat]);
    expect(hasPromotion(swordsman, undefined, dependencies)).to.true;
    expect(hasPromotion(swordsman, Veteran, dependencies)).to.true;
    expect(hasPromotion(swordsman, CombatII, dependencies)).to.false;
    expect(promotionLevel(swordsman, dependencies)).to.equal(2);
  });

  it("don't see another unit's promotions", (): void => {
    const { dependencies, unit, unitImprovementRegistry } = setUp(),
      first = unit(),
      second = unit();

    unitImprovementRegistry.register(new Veteran(first));

    expect(hasPromotion(second, Veteran, dependencies)).to.false;
    expect(promotionLevel(second, dependencies)).to.equal(0);
  });
});

describe('grantPromotion', (): void => {
  it('grants the promotion when no GrantPromotion rule answers, as before', (): void => {
    const { dependencies, unit, unitImprovementRegistry } = setUp(),
      swordsman = unit(),
      granted = grantPromotion(swordsman, Veteran, 'building', dependencies);

    expect(granted).to.instanceof(Veteran);
    expect((granted as Veteran).unit()).to.equal(swordsman);
    expect(unitImprovementRegistry.getByUnit(swordsman)).to.eql([granted]);
  });

  it('registers another instance for a unit that has one already, as the sites did', (): void => {
    const { dependencies, unit } = setUp(),
      swordsman = unit();

    grantPromotion(swordsman, Veteran, 'building', dependencies);
    grantPromotion(swordsman, Veteran, 'battle', dependencies);

    expect(promotionLevel(swordsman, dependencies)).to.equal(2);
  });

  it('asks GrantPromotion with the unit, the promotion and the cause', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit(),
      asked: [Unit, typeof Promotion, PromotionCause, unknown][] = [];

    ruleRegistry.register(
      new GrantPromotion(
        new Effect(
          (
            asking: Unit,
            PromotionType: typeof Promotion,
            cause: PromotionCause,
            source: unknown
          ): undefined => {
            asked.push([asking, PromotionType, cause, source]);

            return undefined;
          }
        )
      )
    );

    grantPromotion(swordsman, Veteran, 'government', dependencies);
    grantPromotion(swordsman, Veteran, 'building', dependencies, Barracks);

    expect(asked).to.eql([
      [swordsman, Veteran, 'government', null],
      [swordsman, Veteran, 'building', Barracks],
    ]);
    expect(hasPromotion(swordsman, Veteran, dependencies)).to.true;
  });

  it('grants the promotion a rule answers with instead', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit();

    ruleRegistry.register(new GrantPromotion(new Effect(() => CombatI)));

    const granted = grantPromotion(
      swordsman,
      Veteran,
      'building',
      dependencies
    );

    expect(granted).to.instanceof(CombatI);
    expect(hasPromotion(swordsman, Veteran, dependencies)).to.false;
    expect(hasPromotion(swordsman, CombatI, dependencies)).to.true;
  });

  it('grants nothing when a rule answers null', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit();

    ruleRegistry.register(new GrantPromotion(new Effect(() => null)));

    expect(grantPromotion(swordsman, Veteran, 'battle', dependencies)).to.null;
    expect(promotionLevel(swordsman, dependencies)).to.equal(0);
  });

  it('gives experience through ExperienceAwarded when a rule answers { xp }', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit(),
      awarded: [Unit, number, PromotionCause, typeof Promotion, unknown][] = [];

    ruleRegistry.register(
      new GrantPromotion(new Effect(() => ({ xp: 5 }))),
      new ExperienceAwarded(
        new Effect(
          (
            to: Unit,
            xp: number,
            cause: PromotionCause,
            Replaced: typeof Promotion,
            source: unknown
          ): void => {
            awarded.push([to, xp, cause, Replaced, source]);
          }
        )
      )
    );

    expect(
      grantPromotion(swordsman, Veteran, 'event', dependencies, Barracks)
    ).to.eql({ xp: 5 });
    expect(awarded).to.eql([[swordsman, 5, 'event', Veteran, Barracks]]);
    expect(promotionLevel(swordsman, dependencies)).to.equal(0);
  });

  it('takes the first answer, and runs no rule after it', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit(),
      ran: string[] = [];

    ruleRegistry.register(
      new GrantPromotion(
        new Criterion((): boolean => false),
        new Effect(() => {
          ran.push('declined');

          return null;
        })
      ),
      new GrantPromotion(
        new Effect(() => {
          ran.push('no answer');

          return undefined;
        })
      ),
      new GrantPromotion(
        new Effect(() => {
          ran.push('first');

          return CombatII;
        })
      ),
      new GrantPromotion(
        new Effect(() => {
          ran.push('second');

          return null;
        })
      )
    );

    expect(
      grantPromotion(swordsman, Veteran, 'building', dependencies)
    ).to.instanceof(CombatII);
    expect(ran).to.eql(['no answer', 'first']);
  });

  it('skips a rule that is switched off', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit(),
      off = new GrantPromotion(new Effect(() => null));

    ruleRegistry.register(off, new GrantPromotion(new Effect(() => CombatI)));
    off.disable();

    expect(
      grantPromotion(swordsman, Veteran, 'building', dependencies)
    ).to.instanceof(CombatI);
  });

  it("doesn't ask again about the promotion a rule answers with", (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit();
    let asked = 0;

    ruleRegistry.register(
      new GrantPromotion(
        new Effect(() => {
          asked++;

          return CombatI;
        })
      )
    );

    grantPromotion(swordsman, Veteran, 'building', dependencies);

    expect(asked).to.equal(1);
  });

  it('names a class that is not a promotion when it refuses it', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit();

    ruleRegistry.register(
      new GrantPromotion(new Effect(() => Barracks as any))
    );

    expect(() =>
      grantPromotion(swordsman, Veteran, 'building', dependencies)
    ).to.throw(TypeError, 'not Barracks.');
  });

  it('refuses an answer that is none of the three', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit();

    ruleRegistry.register(
      new GrantPromotion(new Effect(() => ({ xp: 'lots' } as any)))
    );

    expect(() =>
      grantPromotion(swordsman, Veteran, 'building', dependencies)
    ).to.throw(TypeError);
  });

  it('adds no rule to a game with none', (): void => {
    const { dependencies, ruleRegistry, unit } = setUp(),
      swordsman = unit(),
      before = ruleRegistry.entries().length;

    grantPromotion(swordsman, Veteran, 'building', dependencies);

    expect(ruleRegistry.entries().length).to.equal(before);
  });
});

describe('revokePromotions', (): void => {
  const withPromotions = () => {
    const state = setUp(),
      swordsman = state.unit(),
      fortified = new Fortified(swordsman),
      veteran = new Veteran(swordsman),
      combatI = new CombatI(swordsman),
      combatII = new CombatII(swordsman),
      revoked: [Unit, Promotion[], boolean][] = [];

    state.unitImprovementRegistry.register(
      fortified,
      veteran,
      combatI,
      combatII
    );

    state.ruleRegistry.register(
      new PromotionsRevoked(
        new Effect(
          (unit: Unit, taken: Promotion[], everything: boolean): void => {
            revoked.push([unit, taken, everything]);
          }
        )
      )
    );

    return {
      ...state,
      combatI,
      combatII,
      fortified,
      revoked,
      swordsman,
      veteran,
    };
  };

  it('takes every promotion by default, and leaves other improvements', (): void => {
    const {
      combatI,
      combatII,
      dependencies,
      fortified,
      revoked,
      swordsman,
      unitImprovementRegistry,
      veteran,
    } = withPromotions();

    expect(revokePromotions(swordsman, undefined, dependencies)).to.eql([
      veteran,
      combatI,
      combatII,
    ]);
    expect(unitImprovementRegistry.getByUnit(swordsman)).to.eql([fortified]);
    expect(revoked).to.eql([[swordsman, [veteran, combatI, combatII], true]]);
  });

  it('takes every promotion for Promotion itself', (): void => {
    const { dependencies, revoked, swordsman } = withPromotions();

    revokePromotions(swordsman, Promotion, dependencies);

    expect(promotionLevel(swordsman, dependencies)).to.equal(0);
    expect(revoked[0][2]).to.true;
  });

  it("takes one class's promotions", (): void => {
    const { combatI, combatII, dependencies, revoked, swordsman, veteran } =
      withPromotions();

    expect(revokePromotions(swordsman, Veteran, dependencies)).to.eql([
      veteran,
    ]);
    expect(promotionsOf(swordsman, dependencies)).to.eql([combatI, combatII]);
    expect(revoked).to.eql([[swordsman, [veteran], false]]);
  });

  it("takes a list of classes' promotions", (): void => {
    const { combatI, dependencies, swordsman, veteran } = withPromotions();

    expect(
      revokePromotions(swordsman, [Veteran, CombatI], dependencies)
    ).to.eql([veteran, combatI]);
  });

  it('takes everything for a list holding Promotion, and nothing for an empty list', (): void => {
    const { dependencies, revoked, swordsman } = withPromotions();

    expect(revokePromotions(swordsman, [], dependencies)).to.eql([]);
    expect(revoked[0][2]).to.false;

    revokePromotions(swordsman, [Veteran, Promotion], dependencies);

    expect(promotionLevel(swordsman, dependencies)).to.equal(0);
    expect(revoked[1][2]).to.true;
  });

  it('takes those a filter picks', (): void => {
    const { combatII, dependencies, swordsman } = withPromotions();

    expect(
      revokePromotions(
        swordsman,
        (promotion: Promotion): boolean => promotion instanceof CombatII,
        dependencies
      )
    ).to.eql([combatII]);
  });

  it("takes nothing for 'none', and runs no rule", (): void => {
    const { dependencies, revoked, swordsman } = withPromotions();

    expect(revokePromotions(swordsman, 'none', dependencies)).to.eql([]);
    expect(promotionLevel(swordsman, dependencies)).to.equal(3);
    expect(revoked).to.eql([]);
  });

  it('still says so when a unit had nothing to take', (): void => {
    const { dependencies, revoked, unit } = withPromotions(),
      recruit = unit();

    expect(revokePromotions(recruit, 'all', dependencies)).to.eql([]);
    expect(revoked).to.eql([[recruit, [], true]]);
  });
});

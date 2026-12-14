import {
  canChoosePromotion,
  orderedPromotions,
  promotionClassOf,
  promotionRequirements,
} from '../allowed';
import { PromotionAllowed, PromotionClass, PromotionOrder } from '../Rules';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Promotion from '../Promotion';
import Unit from '@civ-clone/core-unit/Unit';
import { Swordsman } from './lib/setUp';
import { expect } from 'chai';
import setUp from './lib/setUp';

class Settlers extends Unit {}
class CombatI extends Promotion {}
class CombatII extends Promotion {}
class GarrisonII extends Promotion {}
class PikeLine extends Promotion {}
class Ace extends Promotion {}
class Unlisted extends Promotion {}

const withTree = () => {
  const state = setUp();

  state.ruleRegistry.register(
    new PromotionClass(
      new Criterion((UnitType: typeof Unit): boolean => UnitType === Settlers),
      new Effect(() => null)
    ),
    new PromotionClass(
      new Criterion((UnitType: typeof Unit): boolean => UnitType === Swordsman),
      new Effect(() => 'foot')
    ),
    ...(
      [
        [CombatI, {}],
        [CombatII, { needs: [CombatI] }],
        [GarrisonII, { classes: ['foot'] }],
        [PikeLine, { classes: ['foot'], needs: [[CombatII, GarrisonII]] }],
        [Ace, { classes: ['aircraft'] }],
      ] as [typeof Promotion, object][]
    ).map(
      ([PromotionType, requirements]) =>
        new PromotionAllowed(
          new Criterion(
            (asked: typeof Promotion): boolean => asked === PromotionType
          ),
          new Effect(() => requirements)
        )
    )
  );

  return state;
};

describe('promotionClassOf', (): void => {
  it('is the first answer, or null', (): void => {
    const { dependencies } = withTree();

    expect(promotionClassOf(Swordsman, dependencies)).to.equal('foot');
    expect(promotionClassOf(Settlers, dependencies)).to.null;
    expect(promotionClassOf(Unit, dependencies)).to.null;
  });
});

describe('promotionRequirements', (): void => {
  it('is the first answer, or null', (): void => {
    const { dependencies } = withTree();

    expect(promotionRequirements(CombatII, dependencies)).to.eql({
      needs: [CombatI],
    });
    expect(promotionRequirements(Unlisted, dependencies)).to.null;
  });
});

describe('canChoosePromotion', (): void => {
  it('needs a class, an allowed class, what it needs, and not to have it', (): void => {
    const { dependencies, unit, unitImprovementRegistry } = withTree(),
      swordsman = unit(),
      settlers = unit(undefined, undefined, Settlers);

    expect(canChoosePromotion(settlers, CombatI, dependencies)).to.false;
    expect(canChoosePromotion(swordsman, Unlisted, dependencies)).to.false;
    expect(canChoosePromotion(swordsman, Ace, dependencies)).to.false;
    expect(canChoosePromotion(swordsman, CombatI, dependencies)).to.true;
    expect(canChoosePromotion(swordsman, CombatII, dependencies)).to.false;
    expect(canChoosePromotion(swordsman, PikeLine, dependencies)).to.false;

    unitImprovementRegistry.register(new CombatI(swordsman));

    expect(canChoosePromotion(swordsman, CombatI, dependencies)).to.false;
    expect(canChoosePromotion(swordsman, CombatII, dependencies)).to.true;

    unitImprovementRegistry.register(new GarrisonII(swordsman));

    expect(canChoosePromotion(swordsman, PikeLine, dependencies)).to.true;
  });
});

describe('orderedPromotions', (): void => {
  it('keeps the order with no rule, and follows PromotionOrder', (): void => {
    const { dependencies, ruleRegistry } = setUp();

    expect(orderedPromotions([CombatII, CombatI], dependencies)).to.eql([
      CombatII,
      CombatI,
    ]);

    ruleRegistry.register(
      new PromotionOrder(new Effect(() => [CombatI, CombatII]))
    );

    expect(orderedPromotions([Ace, CombatII, CombatI], dependencies)).to.eql([
      Ace,
      CombatI,
      CombatII,
    ]);
  });
});

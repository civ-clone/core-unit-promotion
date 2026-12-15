"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.promotionHealingSteps = exports.promotionHeal = exports.promotionMoves = exports.promotionStrength = exports.promotionFlatYield = exports.promotionYield = exports.baseValue = void 0;
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PromotionHealing_1 = require("./Rules/PromotionHealing");
const Strength_1 = require("@civ-clone/core-unit/Rules/Strength");
const promotions_1 = require("./promotions");
const ids = (id) => (id === undefined ? [] : [id]);
/** The value of `YieldType` that `UnitType` has before anything changes it (`BaseYield`). */
const baseValue = (UnitType, YieldType, ruleRegistry = RuleRegistry_1.instance) => {
    const baseYield = new YieldType();
    ruleRegistry.process(Yield_1.BaseYield, UnitType, baseYield);
    return baseYield.value();
};
exports.baseValue = baseValue;
/**
 * A unit `Yield` rule: a unit with `Promotion` always has `share` of its type's base `Yield` (`BaseYield`) added, named
 *  after the promotion's class, as a veteran's +50% attack is. Described as `{ type: 'promotion_yield', subject:
 *  Promotion, yield, value: share, of: 'base' }`.
 */
const promotionYield = ({ id, Promotion: PromotionType, share, Yield: YieldType, }, { ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => new Yield_1.Yield(...ids(id), new Criterion_1.default((unit, unitYield) => unitYield instanceof YieldType), new Criterion_1.default((unit) => (0, promotions_1.hasPromotion)(unit, PromotionType, { unitImprovementRegistry })), new Effect_1.default((unit, unitYield) => {
    unitYield.add((0, exports.baseValue)(unit.constructor, YieldType, ruleRegistry) *
        share, PromotionType.name);
}), new Description_1.default({
    type: 'promotion_yield',
    subject: PromotionType,
    yield: YieldType,
    value: share,
    of: 'base',
}));
exports.promotionYield = promotionYield;
/**
 * A unit `Yield` rule: a unit with `Promotion` always has `value` more `Yield`, named after the promotion's class, such
 *  as a sentry's +1 sight. Described as `{ type: 'promotion_yield_flat', subject: Promotion, yield, value }`.
 */
const promotionFlatYield = ({ id, Promotion: PromotionType, value, Yield: YieldType, }, { unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => new Yield_1.Yield(...ids(id), new Criterion_1.default((unit, unitYield) => unitYield instanceof YieldType), new Criterion_1.default((unit) => (0, promotions_1.hasPromotion)(unit, PromotionType, { unitImprovementRegistry })), new Effect_1.default((unit, unitYield) => {
    unitYield.add(value, PromotionType.name);
}), new Description_1.default({
    type: 'promotion_yield_flat',
    subject: PromotionType,
    yield: YieldType,
    value,
}));
exports.promotionFlatYield = promotionFlatYield;
/**
 * A `Strength` rule (core-unit): in a battle, a unit with `Promotion` on the given `side` has `share` of its type's
 *  base attack or defence added when `when` says so. It is a share of the base value, not of the running total, so it
 *  is the same whatever order the `Strength` rules run in. Described as `{ type: 'promotion_strength', subject:
 *  Promotion, yield: Attack or Defence, value: share, of: 'base', ...describe }`.
 */
const promotionStrength = ({ id, Promotion: PromotionType, share, side, when = () => true, describe = {}, }, { ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => {
    const YieldType = side === 'attack' ? Yields_1.Attack : Yields_1.Defence, sides = (attacker, defender) => side === 'attack' ? [attacker, defender] : [defender, attacker];
    return new Strength_1.default(...ids(id), new Criterion_1.default((attacker, defender) => {
        const [unit, other] = sides(attacker, defender);
        return ((0, promotions_1.hasPromotion)(unit, PromotionType, { unitImprovementRegistry }) &&
            when(unit, other));
    }), new Effect_1.default((attacker, defender, attack, defence) => {
        const [unit] = sides(attacker, defender);
        (side === 'attack' ? attack : defence).add((0, exports.baseValue)(unit.constructor, YieldType, ruleRegistry) *
            share, PromotionType.name);
    }), new Description_1.default({
        ...describe,
        type: 'promotion_strength',
        subject: PromotionType,
        yield: YieldType,
        value: share,
        of: 'base',
    }));
};
exports.promotionStrength = promotionStrength;
/**
 * A unit `Yield` rule: a unit with `Promotion` has `moves` more `Movement`. Described as `{ type: 'unit_movement',
 *  subject: Promotion, value: moves }`.
 */
const promotionMoves = ({ id, Promotion: PromotionType, moves }, { unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => new Yield_1.Yield(...ids(id), new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.Movement), new Criterion_1.default((unit) => (0, promotions_1.hasPromotion)(unit, PromotionType, { unitImprovementRegistry })), new Effect_1.default((unit, unitYield) => unitYield.add(moves, PromotionType.name)), new Description_1.default({
    type: 'unit_movement',
    subject: PromotionType,
    value: moves,
}));
exports.promotionMoves = promotionMoves;
/**
 * A `PromotionHealing` rule: a unit heals `steps` more a turn while one of its player's units on its tile (itself
 *  included) has `Promotion`, as a medic's do. It only matters in a game whose healing asks `PromotionHealing`, so
 *  offer such a promotion only where `hasHealing` holds. Described as `{ type: 'promotion_heal', subject: Promotion,
 *  value: steps }`.
 */
const promotionHeal = ({ id, Promotion: PromotionType, steps }, { unitImprovementRegistry = UnitImprovementRegistry_1.instance, unitRegistry = UnitRegistry_1.instance, } = {}) => new PromotionHealing_1.default(...ids(id), new Criterion_1.default((unit) => unitRegistry
    .getByTile(unit.tile())
    .some((other) => other.player() === unit.player() &&
    !other.destroyed() &&
    (0, promotions_1.hasPromotion)(other, PromotionType, { unitImprovementRegistry }))), new Effect_1.default(() => steps), new Description_1.default({
    type: 'promotion_heal',
    subject: PromotionType,
    value: steps,
}));
exports.promotionHeal = promotionHeal;
/** The extra steps `unit` heals this turn for promotions: every `PromotionHealing` answer, added. */
const promotionHealingSteps = (unit, ruleRegistry = RuleRegistry_1.instance) => ruleRegistry
    .process(PromotionHealing_1.default, unit)
    .reduce((total, steps) => total + (typeof steps === 'number' ? steps : 0), 0);
exports.promotionHealingSteps = promotionHealingSteps;
//# sourceMappingURL=effects.js.map
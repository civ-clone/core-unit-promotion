"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.revokePromotions = exports.grantPromotion = exports.promotionLevel = exports.hasPromotion = exports.promotionsOf = exports.firstAnswer = void 0;
const GrantPromotion_1 = require("./Rules/GrantPromotion");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const ExperienceAwarded_1 = require("./Rules/ExperienceAwarded");
const Promotion_1 = require("./Promotion");
const PromotionsRevoked_1 = require("./Rules/PromotionsRevoked");
const isPromotionClass = (value) => typeof value === 'function' &&
    (value === Promotion_1.default || value.prototype instanceof Promotion_1.default);
/**
 * The first answer that isn't `undefined` from `RuleType`'s rules, in the order they run, running no rule after it.
 *  `undefined` with none.
 */
const firstAnswer = (ruleRegistry, RuleType, ...args) => {
    const rules = ruleRegistry.get(RuleType);
    for (let index = 0; index < rules.length; index++) {
        if (!rules[index].validate(...args)) {
            continue;
        }
        const answer = rules[index].process(...args);
        if (answer !== undefined) {
            return answer;
        }
    }
    return undefined;
};
exports.firstAnswer = firstAnswer;
/** `unit`'s promotions, in the order they were registered. */
const promotionsOf = (unit, { unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => unitImprovementRegistry
    .getByUnit(unit)
    .filter((improvement) => improvement instanceof Promotion_1.default);
exports.promotionsOf = promotionsOf;
/** Whether `unit` has a promotion of class `PromotionType`: any promotion, by default. */
const hasPromotion = (unit, PromotionType = Promotion_1.default, { unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => unitImprovementRegistry
    .getByUnit(unit)
    .some((improvement) => improvement instanceof PromotionType);
exports.hasPromotion = hasPromotion;
/**
 * How many promotions `unit` has: 0 for none. It counts instances, so a unit granted the same promotion twice (as
 *  `grantPromotion` allows) counts it twice: read it as "has any" (`> 0`) unless the game grants each once.
 */
const promotionLevel = (unit, dependencies = {}) => (0, exports.promotionsOf)(unit, dependencies).length;
exports.promotionLevel = promotionLevel;
/**
 * Grants `unit` the promotion `PromotionType` for `cause` (by `source`, the building, Wonder or government class that
 *  gives it, if the caller names one), unless a `GrantPromotion` rule answers otherwise (the first
 *  answer wins):
 *
 * - another promotion class: that is granted instead (and not asked about again);
 * - `{ xp }`: `ExperienceAwarded` is processed with it (and what it replaced), for a package that keeps experience, and nothing is granted;
 * - `null`: nothing is granted.
 *
 * With no answer, `PromotionType` is granted, as a game did before it asked: a new instance is registered, whether or
 *  not the unit already has one. A game with no `GrantPromotion` rule runs no rule here.
 */
const grantPromotion = (unit, PromotionType, cause, { ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}, source = null) => {
    const answer = (0, exports.firstAnswer)(ruleRegistry, GrantPromotion_1.GrantPromotion, unit, PromotionType, cause, source);
    if (answer === null) {
        return null;
    }
    if (answer !== undefined && !isPromotionClass(answer)) {
        if (typeof answer.xp !== 'number' || !Number.isFinite(answer.xp)) {
            throw new TypeError(`GrantPromotion: an answer is a Promotion class, { xp: number } or null, not ${typeof answer === 'function'
                ? answer.name
                : JSON.stringify(answer)}.`);
        }
        ruleRegistry.process(ExperienceAwarded_1.default, unit, answer.xp, cause, PromotionType, source);
        return { xp: answer.xp };
    }
    const promotion = new (answer !== null && answer !== void 0 ? answer : PromotionType)(unit);
    unitImprovementRegistry.register(promotion);
    return promotion;
};
exports.grantPromotion = grantPromotion;
/**
 * Takes `which` of `unit`'s promotions from it (all of them, by default), and processes `PromotionsRevoked` with what
 *  was taken, even when that was nothing. `everything` is true for `'all'`, `Promotion` or a list holding `Promotion`:
 *  a filter is always partial, even one that picks every promotion. `'none'` takes nothing and runs no rule. Returns what was taken.
 */
const revokePromotions = (unit, which = 'all', { ruleRegistry = RuleRegistry_1.instance, unitImprovementRegistry = UnitImprovementRegistry_1.instance, } = {}) => {
    if (which === 'none') {
        return [];
    }
    const everything = which === 'all' ||
        which === Promotion_1.default ||
        (Array.isArray(which) && which.includes(Promotion_1.default)), picks = (promotion) => everything
        ? true
        : isPromotionClass(which)
            ? promotion instanceof which
            : Array.isArray(which)
                ? which.some((PromotionType) => promotion instanceof PromotionType)
                : which(promotion), revoked = (0, exports.promotionsOf)(unit, { unitImprovementRegistry }).filter(picks);
    revoked.forEach((promotion) => unitImprovementRegistry.unregister(promotion));
    ruleRegistry.process(PromotionsRevoked_1.default, unit, revoked, everything);
    return revoked;
};
exports.revokePromotions = revokePromotions;
//# sourceMappingURL=promotions.js.map
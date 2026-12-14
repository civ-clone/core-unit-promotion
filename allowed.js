"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderedPromotions = exports.canChoosePromotion = exports.promotionRequirements = exports.promotionClassOf = void 0;
const PromotionAllowed_1 = require("./Rules/PromotionAllowed");
const promotions_1 = require("./promotions");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const PromotionClass_1 = require("./Rules/PromotionClass");
const PromotionOrder_1 = require("./Rules/PromotionOrder");
const Order_1 = require("@civ-clone/core-rule/Order");
/** `UnitType`'s promotion class: the first `PromotionClass` answer, or `null` for none. */
const promotionClassOf = (UnitType, { ruleRegistry = RuleRegistry_1.instance } = {}) => { var _a; return (_a = (0, promotions_1.firstAnswer)(ruleRegistry, PromotionClass_1.default, UnitType)) !== null && _a !== void 0 ? _a : null; };
exports.promotionClassOf = promotionClassOf;
/**
 * What `PromotionType` needs, for `unit` (or in general, for `null`): the first `PromotionAllowed` answer, or `null`
 *  when it can't be chosen.
 */
const promotionRequirements = (PromotionType, unit = null, { ruleRegistry = RuleRegistry_1.instance } = {}) => { var _a; return (_a = (0, promotions_1.firstAnswer)(ruleRegistry, PromotionAllowed_1.PromotionAllowed, PromotionType, unit)) !== null && _a !== void 0 ? _a : null; };
exports.promotionRequirements = promotionRequirements;
/**
 * Whether `unit` may choose `PromotionType` now: it can be chosen (`PromotionAllowed`), the unit's type has a class
 *  (`PromotionClass`) it allows, the unit has every promotion it needs, and it hasn't the promotion already. Whether a
 *  level is owed is for whatever keeps experience.
 */
const canChoosePromotion = (unit, PromotionType, dependencies = {}) => {
    var _a;
    const requirements = (0, exports.promotionRequirements)(PromotionType, unit, dependencies), unitClass = (0, exports.promotionClassOf)(unit.constructor, dependencies);
    if (requirements === null || unitClass === null) {
        return false;
    }
    if (requirements.classes !== undefined &&
        !requirements.classes.includes(unitClass)) {
        return false;
    }
    if ((0, promotions_1.hasPromotion)(unit, PromotionType, dependencies)) {
        return false;
    }
    return ((_a = requirements.needs) !== null && _a !== void 0 ? _a : []).every((need) => (Array.isArray(need) ? need : [need]).some((Needed) => (0, promotions_1.hasPromotion)(unit, Needed, dependencies)));
};
exports.canChoosePromotion = canChoosePromotion;
/** `promotions` in the order the `PromotionOrder` rules give: as they are, with none. */
const orderedPromotions = (promotions, { ruleRegistry = RuleRegistry_1.instance } = {}) => (0, Order_1.ordered)(promotions, PromotionOrder_1.default, ruleRegistry);
exports.orderedPromotions = orderedPromotions;
//# sourceMappingURL=allowed.js.map
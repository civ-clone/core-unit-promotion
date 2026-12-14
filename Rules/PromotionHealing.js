"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromotionHealing = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * The extra steps `unit` heals this turn because of a promotion (a medic's, on its tile): every answer is added (see
 *  `promotionHealingSteps`). A game's healing asks it; one that doesn't ask has no promotion that heals.
 */
class PromotionHealing extends Rule_1.default {
}
exports.PromotionHealing = PromotionHealing;
exports.default = PromotionHealing;
//# sourceMappingURL=PromotionHealing.js.map
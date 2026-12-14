"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromotionAllowed = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Who may choose `Promotion`, and what it needs: the first answer that isn't `undefined`. A promotion with no answer
 *  is never offered as a choice, though it can still be granted. `unit` is the unit choosing, so a rule can answer by
 *  its player (an advance it needs) or the game; `null` when the question is about the promotion in general (a
 *  Civilopedia's page), where a rule answers with what it needs at most.
 */
class PromotionAllowed extends Rule_1.default {
}
exports.PromotionAllowed = PromotionAllowed;
exports.default = PromotionAllowed;
//# sourceMappingURL=PromotionAllowed.js.map
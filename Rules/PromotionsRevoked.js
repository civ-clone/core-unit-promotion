"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromotionsRevoked = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * `revokePromotions` took `revoked` from `unit`. `everything` is whether it was asked to take all of the unit's
 *  promotions (and not some kinds), so that a package that keeps experience can drop it too, even from a unit that had
 *  no promotion yet.
 */
class PromotionsRevoked extends Rule_1.default {
}
exports.PromotionsRevoked = PromotionsRevoked;
exports.default = PromotionsRevoked;
//# sourceMappingURL=PromotionsRevoked.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GrantPromotion = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Asked by `grantPromotion` before `unit` is granted `Promotion` for `cause`, by `source` if the grant names one (the
 *  building, Wonder or government class that gives it), or `null`. The first rule, in the order rules run,
 *  whose criteria match and whose answer isn't `undefined` decides, and the rules after it aren't run, so a rule's
 *  effect runs only when it is the one that answers. With no answer, `Promotion` is granted.
 *
 * This is how an add-on replaces a game's own promotions without superseding every rule that grants one.
 */
class GrantPromotion extends Rule_1.default {
}
exports.GrantPromotion = GrantPromotion;
exports.default = GrantPromotion;
//# sourceMappingURL=GrantPromotion.js.map
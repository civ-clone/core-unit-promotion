"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasHealing = exports.hasHitPoints = exports.HEALS_UNITS = void 0;
const CombatResolver_1 = require("@civ-clone/core-unit/Rules/CombatResolver");
const Yields_1 = require("@civ-clone/core-unit/Yields");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const effects_1 = require("./effects");
/** The description a healing rule carries, so that `hasHealing` finds it. */
exports.HEALS_UNITS = 'heals_units';
const unitTypesOf = (game) => {
    var _a, _b;
    return ((_b = (_a = game.availableCityBuildItems) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : []).filter((item) => typeof item === 'function' && item.prototype instanceof Unit_1.default);
};
/**
 * Whether units in `game` have hit points: a `CombatResolver` rule is registered (battles are fought in rounds), or a
 *  unit type has a base `HitPoints` above 0. The types are `unitTypes`, or those the game can build. Ask once the
 *  game's rules are registered: the answer doesn't change after that.
 */
const hasHitPoints = (game, unitTypes = unitTypesOf(game)) => game.rules.get(CombatResolver_1.default).length > 0 ||
    unitTypes.some((UnitType) => (0, effects_1.baseValue)(UnitType, Yields_1.HitPoints, game.rules) > 0);
exports.hasHitPoints = hasHitPoints;
/**
 * Whether `game` heals its units: an enabled rule describes healing (a `Description` of type `heals_units`), as
 *  base-unit-healing's `healingRules` do. Ask once the game's rules are registered.
 */
const hasHealing = (game) => game.rules
    .entries()
    .some((rule) => {
    var _a, _b, _c;
    return rule.enabled() &&
        ((_c = (_b = (_a = rule).descriptions) === null || _b === void 0 ? void 0 : _b.call(_a)) !== null && _c !== void 0 ? _c : []).some(({ type }) => type === exports.HEALS_UNITS);
});
exports.hasHealing = hasHealing;
//# sourceMappingURL=capabilities.js.map
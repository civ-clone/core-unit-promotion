import { ExperienceInstead } from './Rules/GrantPromotion';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import Promotion from './Promotion';
import PromotionCause from './PromotionCause';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** The registries the helpers read: the game's (`game.rules`, `game.unitImprovements`), or the shared instances. */
export interface PromotionDependencies {
  ruleRegistry?: RuleRegistry;
  unitImprovementRegistry?: UnitImprovementRegistry;
}
/** What `grantPromotion` did: the promotion it registered, the experience it gave instead, or `null` for nothing. */
export type GrantResult = Promotion | ExperienceInstead | null;
/**
 * Which of a unit's promotions `revokePromotions` takes: `'all'`, `'none'`, those of a class (or of any of a list of
 *  classes), or those a filter picks.
 */
export type RevokedPromotions =
  | 'all'
  | 'none'
  | typeof Promotion
  | readonly (typeof Promotion)[]
  | ((promotion: Promotion) => boolean);
/**
 * The first answer that isn't `undefined` from `RuleType`'s rules, in the order they run, running no rule after it.
 *  `undefined` with none.
 */
export declare const firstAnswer: <RuleType extends Rule<any[], any>>(
  ruleRegistry: RuleRegistry,
  RuleType: new (...args: any[]) => RuleType,
  ...args: RuleType extends Rule<infer A extends any[], any> ? A : never
) => (RuleType extends Rule<any[], infer R> ? R : never) | undefined;
/** `unit`'s promotions, in the order they were registered. */
export declare const promotionsOf: (
  unit: Unit,
  { unitImprovementRegistry }?: PromotionDependencies
) => Promotion[];
/** Whether `unit` has a promotion of class `PromotionType`: any promotion, by default. */
export declare const hasPromotion: (
  unit: Unit,
  PromotionType?: typeof Promotion,
  { unitImprovementRegistry }?: PromotionDependencies
) => boolean;
/**
 * How many promotions `unit` has: 0 for none. It counts instances, so a unit granted the same promotion twice (as
 *  `grantPromotion` allows) counts it twice: read it as "has any" (`> 0`) unless the game grants each once.
 */
export declare const promotionLevel: (
  unit: Unit,
  dependencies?: PromotionDependencies
) => number;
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
export declare const grantPromotion: (
  unit: Unit,
  PromotionType: typeof Promotion,
  cause: PromotionCause,
  { ruleRegistry, unitImprovementRegistry }?: PromotionDependencies,
  source?: unknown
) => GrantResult;
/**
 * Takes `which` of `unit`'s promotions from it (all of them, by default), and processes `PromotionsRevoked` with what
 *  was taken, even when that was nothing. `everything` is true for `'all'`, `Promotion` or a list holding `Promotion`:
 *  a filter is always partial, even one that picks every promotion. `'none'` takes nothing and runs no rule. Returns what was taken.
 */
export declare const revokePromotions: (
  unit: Unit,
  which?: RevokedPromotions,
  { ruleRegistry, unitImprovementRegistry }?: PromotionDependencies
) => Promotion[];

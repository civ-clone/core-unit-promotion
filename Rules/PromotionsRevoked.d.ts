import Promotion from '../Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * `revokePromotions` took `revoked` from `unit`. `everything` is whether it was asked to take all of the unit's
 *  promotions (and not some kinds), so that a package that keeps experience can drop it too, even from a unit that had
 *  no promotion yet.
 */
export declare class PromotionsRevoked extends Rule<
  [unit: Unit, revoked: Promotion[], everything: boolean],
  void
> {}
export default PromotionsRevoked;

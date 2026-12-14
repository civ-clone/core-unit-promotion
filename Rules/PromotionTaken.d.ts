import Promotion from '../Promotion';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** `unit`'s player chose `promotion` for it, with a level it had earned: for a notice, or what follows a choice. */
export declare class PromotionTaken extends Rule<
  [unit: Unit, promotion: Promotion],
  void
> {}
export default PromotionTaken;

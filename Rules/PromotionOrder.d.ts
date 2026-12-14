import Order from '@civ-clone/core-rule/Order';
import Promotion from '../Promotion';
/**
 * The order promotions are listed in, for a choice, a computer player's ties and a Civilopedia: each rule gives a
 *  sequence, as core-rule's `Order` does (see `orderedPromotions`).
 */
export declare class PromotionOrder extends Order<typeof Promotion> {}
export default PromotionOrder;

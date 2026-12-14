/**
 * Why a unit is granted a promotion:
 *
 * - `building`: a building gave it to a unit built in its city (Barracks);
 * - `battle`: it won a battle;
 * - `government`: its player's government gives it (Civ2's Communism for diplomats);
 * - `mission`: it came back from a mission (a spy that escapes);
 * - `event`: it arrived through an event (Partisans, barbarian raiders);
 * - `choice`: its player chose it, with a level it had earned.
 */
export type PromotionCause =
  | 'building'
  | 'battle'
  | 'government'
  | 'mission'
  | 'event'
  | 'choice';

/** Every `PromotionCause`. */
export const promotionCauses: readonly PromotionCause[] = Object.freeze([
  'building',
  'battle',
  'government',
  'mission',
  'event',
  'choice',
]);

export default PromotionCause;

# core-unit-promotion

Promotions for civ-clone: what a unit has earned. A `Promotion` is a `UnitImprovement`, kept in the game's unit
improvements and saved by its class name. This package has the concept, the helpers every game uses to grant, check and
revoke promotions, the rule types a game's promotions are made of, and builders for their effects. It has no numbers
and registers nothing on import: a game or an add-on brings its promotions.

The core packages it builds on (core-rule, core-unit, core-unit-improvement, core-yield) are peer dependencies, so a game
has one copy of each, and `instanceof Promotion` holds across packages.

## The helpers (`promotions`)

Each takes the game's registries as its last argument (`{ ruleRegistry, unitImprovementRegistry }`: `game.rules`,
`game.unitImprovements`), or uses the shared instances without them.

- `promotionsOf(unit)`: the unit's promotions, in the order they were registered.
- `hasPromotion(unit, P = Promotion)`: whether it has a promotion of class `P`, or any.
- `promotionLevel(unit)`: how many promotions it has.
- `grantPromotion(unit, P, cause)`: grants `P` for `cause` (`PromotionCause`: `building`, `battle`, `government`,
  `mission`, `event` or `choice`), unless a `GrantPromotion` rule answers otherwise:
  - the first rule, in the order rules run, whose criteria match and whose answer isn't `undefined` decides, and no rule
    after it runs;
  - an answer is another promotion class, granted instead (and not asked about again), `{ xp: n }`, experience instead
    (`ExperienceAwarded` is processed with it, for a package that keeps experience), or `null`, nothing;
  - with no answer, `P` is granted: a new instance is registered, whether or not the unit already has one.

  It returns what it did: the promotion, `{ xp }`, or `null`.
- `revokePromotions(unit, which = 'all')`: takes the unit's promotions (`'all'`), those of a class or a list of classes,
  or those a filter picks, and processes `PromotionsRevoked (unit, revoked, everything)`, even when nothing was taken.
  `'none'` takes nothing and runs no rule. It returns what it took.

A game with no `GrantPromotion` or `PromotionsRevoked` rule registers none by calling these: processing a rule type with
no rules adds nothing to the game's rules.

## Rule types (`Rules`)

- `GrantPromotion (unit, P, cause) → P' | { xp } | null | undefined`: the seam an add-on replaces a game's own
  promotions through.
- `ExperienceAwarded (unit, xp, cause)`: a `GrantPromotion` answer gave experience instead of a promotion.
- `PromotionsRevoked (unit, revoked, everything)`: `revokePromotions` ran; `everything` is whether it was asked to take
  every promotion.
- `PromotionClass (UnitType) → string | null`: the class a unit type takes promotions as. First answer wins; none is no
  class.
- `PromotionAllowed (P) → { classes?, needs? }`: who may choose a promotion, and what it needs first. First answer wins;
  a promotion with none can't be chosen.
- `PromotionOrder`: core-rule's `Order`, for the order promotions are listed in.
- `PromotionTaken (unit, promotion)`: a player chose a promotion.
- `PromotionHealing (unit) → steps`: extra healing from promotions, every answer added (`promotionHealingSteps`).

With them (`allowed`): `promotionClassOf(UnitType)`, `promotionRequirements(P)`, `canChoosePromotion(unit, P)` and
`orderedPromotions(list)`.

## Effects (`effects`)

Each builds one rule, with a `Description` so a Civilopedia can word it, and an `id` if given one.

- `promotionYield({ id?, Promotion, share, Yield })`: a core-unit `Yield` rule. A unit with the promotion always has
  `share` of its type's base value added, named for the promotion, as a veteran's +50% is.
- `promotionStrength({ id?, Promotion, share, side, when?, describe? })`: a core-unit `Strength` rule. In a battle, the
  attacker's attack or the defender's defence gains `share` of its type's base value when `when(unit, other)` holds. A
  share of the base value, so the order `Strength` rules run in doesn't matter.
- `promotionMoves({ id?, Promotion, moves })`: a `Yield` rule adding `Movement`.
- `promotionHeal({ id?, Promotion, steps })`: a `PromotionHealing` rule. Units of the player on a tile with a unit that
  has the promotion heal `steps` more. It only matters in a game whose healing asks `PromotionHealing`.

## Capabilities (`capabilities`)

What a game has, so rules don't assume it. Ask once the game's rules are registered.

- `hasHitPoints(game, unitTypes?)`: a `CombatResolver` rule is registered, or a unit type (those the game can build, by
  default) has a base `HitPoints` above 0.
- `hasHealing(game)`: an enabled rule has a `Description` of type `heals_units` (`HEALS_UNITS`), as base-unit-healing's
  healing rules do.

# core-unit-promotion

Promotions for civ-clone: what a unit has earned. A `Promotion` is a `UnitImprovement`, kept in the game's unit
improvements and saved by its class name. This package has the concept, the helpers every game uses to grant, check and
revoke promotions, the rule types a game's promotions are made of, and builders for their effects. It has no numbers
and registers nothing on import: a game or an add-on brings its promotions.

The core packages it builds on (core-rule, core-unit, core-unit-improvement, core-yield) are peer dependencies, so a game
has one copy of each, and `instanceof Promotion` holds across packages. A game must have one copy of this package too:
two copies make two `Promotion` classes, and a promotion from one isn't one to the other's helpers.

## The helpers (`promotions`)

Each takes the game's registries as its last argument (`{ ruleRegistry, unitImprovementRegistry }`: `game.rules`,
`game.unitImprovements`), or uses the shared instances without them.

- `promotionsOf(unit)`: the unit's promotions, in the order they were registered.
- `hasPromotion(unit, P = Promotion)`: whether it has a promotion of class `P`, or any.
- `promotionLevel(unit)`: how many promotions it has, counting each instance (a unit granted Veteran twice counts 2).
- `grantPromotion(unit, P, cause, dependencies?, source?)`: grants `P` for `cause` (`PromotionCause`: `building`,
  `battle`, `government`, `mission`, `event` or `choice`), by `source` if the caller names one (the building, Wonder or
  government class that gives it), unless a `GrantPromotion` rule answers otherwise:
  - the first rule, in the order rules run, whose criteria match and whose answer isn't `undefined` decides, and no rule
    after it runs;
  - an answer is another promotion class, granted instead (and not asked about again), `{ xp: n }`, experience instead
    (`ExperienceAwarded` is processed with it and what it replaced, for a package that keeps experience), or `null`, nothing;
  - with no answer, `P` is granted: a new instance is registered, whether or not the unit already has one.

  It returns what it did: the promotion, `{ xp }`, or `null`.
- `revokePromotions(unit, which = 'all')`: takes the unit's promotions (`'all'`), those of a class or a list of classes,
  or those a filter picks, and processes `PromotionsRevoked (unit, revoked, everything)`, even when nothing was taken.
  `'none'` takes nothing and runs no rule. It returns what it took. `everything` is true for `'all'`, `Promotion`, or a
  list holding `Promotion`; a filter is always partial.

A game with no `GrantPromotion` or `PromotionsRevoked` rule registers none by calling these: processing a rule type with
no rules adds nothing to the game's rules.

## Rule types (`Rules`)

- `GrantPromotion (unit, P, cause, source) → P' | { xp } | null | undefined`: the seam an add-on replaces a game's own
  promotions through.
- `ExperienceAwarded (unit, xp, cause, P, source)`: a `GrantPromotion` answer gave experience instead of a promotion.
- `PromotionsRevoked (unit, revoked, everything)`: `revokePromotions` ran; `everything` is whether it was asked to take
  every promotion.
- `PromotionClass (UnitType) → string | null`: the class a unit type takes promotions as. First answer wins; none is no
  class.
- `PromotionAllowed (P, unit | null) → { classes?, needs? }`: who may choose a promotion, and what it needs first, for
  the unit choosing (`null` asks in general, for a Civilopedia). First answer wins; a promotion with none can't be
  chosen. `needs` entries are all required; an entry that is a list is met by any one of it.
- `PromotionOrder`: core-rule's `Order`, for the order promotions are listed in.
- `PromotionTaken (unit, promotion)`: a player chose a promotion.
- `PromotionHealing (unit) → steps`: extra healing from promotions, every answer added (`promotionHealingSteps`).

With them (`allowed`): `promotionClassOf(UnitType)`, `promotionRequirements(P, unit?)`, `canChoosePromotion(unit, P)` and
`orderedPromotions(list)`.

## Effects (`effects`)

Each builds one rule, with a `Description` so a Civilopedia can word it (`promotion_yield`, `promotion_strength`,
`unit_movement` and `promotion_heal`, each with the promotion as its `subject`), and an `id` if given one.

- `promotionYield({ id?, Promotion, share, Yield })`: a core-unit `Yield` rule. A unit with the promotion always has
  `share` of its type's base value added, named for the promotion, as a veteran's +50% is.
- `promotionFlatYield({ id?, Promotion, value, Yield })`: a core-unit `Yield` rule. A unit with the promotion always has
  `value` more of `Yield`, whatever its type's base value, named for the promotion: a sentry's +1 sight. Described as
  `{ type: 'promotion_yield_flat', subject: Promotion, yield: Yield, value }`.
- `promotionStrength({ id?, Promotion, share, side, when?, describe? })`: a core-unit `Strength` rule. In a battle, the
  attacker's attack or the defender's defence gains `share` of its type's base value when `when(unit, other)` holds. A
  share of the base value, so the order `Strength` rules run in doesn't matter. `describe` adds fields that say when it
  applies, in a form a reader can word: `{ against: [Naval] }`, `{ on: [Hills] }`, `{ inCity: true }`.
- `promotionMoves({ id?, Promotion, moves })`: a `Yield` rule adding `Movement`.
- `promotionHeal({ id?, Promotion, steps })`: a `PromotionHealing` rule. Units of the player on a tile with a unit that
  has the promotion heal `steps` more. It only matters in a game whose healing asks `PromotionHealing`.

## Capabilities (`capabilities`)

What a game has, so rules don't assume it. Ask once the game's rules are registered.

- `hasHitPoints(game, unitTypes?)`: a `CombatResolver` rule is registered, or a unit type (those the game can build, by
  default) has a base `HitPoints` above 0.
- `hasHealing(game)`: an enabled rule has a `Description` of type `heals_units` (`HEALS_UNITS`), as base-unit-healing's
  healing rules do.

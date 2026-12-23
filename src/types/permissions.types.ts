/**
 * The authorization vocabulary.
 *
 * Source of truth: `api-doc/admin/api/permissions.md` (the matrix) and
 * `api-doc/admin/api/authorization.md` (the three `/permissions` endpoints).
 *
 * **Why the names are hard-coded here and the level matrix is not.** The docs
 * draw that line themselves: `GET /permissions/catalog` requires no permission
 * because "the vocabulary is what a dashboard is written against"
 * (`authorization.md`), while `permissions.md` says in as many words *"Do not
 * hard-code the matrix below into the dashboard"*. So the 132 **names** live
 * here as literal types — a typo becomes a compile error rather than a module
 * that silently never renders — and **who holds what** comes only from
 * `GET /permissions/me`, never from this file.
 *
 * `permissions.types.test.ts` parses `permissions.md` and diffs it against these
 * tuples, so this transcription is checked rather than trusted.
 */

import type { AdminTier } from '@/types/auth.types';

// ─── The catalogue ────────────────────────────────────────────────────────────

/**
 * All 160 permissions, `family.resource.action`, in the doc's own family order.
 *
 * The 160th is **`users.team.manage`** (2026-11-30 upstream, built here 2026-12-22 —
 * jovi-mall's team accounts, `users.md` § Team members): suspend, reinstate or remove ONE
 * staff member of a vendor or agency business, on `/team-members/:memberId/*`.
 * `destructive`, tiers 1–2, refused to Support at boot. Reading a team needs nothing new —
 * it rides on `vendors.read` / `agencies.read` / `users.read`. 160 / 136 / 56, measured
 * with `npm run authz:matrix`.
 *
 * The 154th–159th are **service listings** (2026-11-07, in the existing
 * `catalog` family — `listings.md`, `FRONTEND-CHANGELOG-service-listings.md`):
 * `catalog.listings.read`, `.contacts.read` (every view audited BEFORE the
 * read), `.review`, `.suspend` and `.reveal-block` — all five every tier,
 * Support included, by the owner's decision — and `.reveals.refund`
 * (`financial`, tiers 1–2). ⚠ `reveal-block` is the first name on the service
 * with a **hyphen** in it; the doc parser in `permissions.types.test.ts` had to
 * learn that. 159 / 135 / 56, measured with `npm run authz:matrix`.
 *
 * The 150th–153rd are the **`referrals`** family (2026-11-02, the 25th —
 * `referrals.md`, `FRONTEND-CHANGELOG-referrals.md`): `referrals.read` and
 * `referrals.partners.decide` (every tier, Support included, by the owner's
 * decision), `referrals.partners.balance` (`financial`, tiers 1–2) and
 * `referrals.settings.write` (`financial`, tier 1). 153 / 129 / 51, measured with
 * `npm run authz:matrix`.
 *
 * The 145th–149th are the **`bookings`** family (2026-10-27, the 24th —
 * `bookings.md`, `FRONTEND-CHANGELOG-bookings.md`): `bookings.read` and
 * `bookings.remind` (every tier, Support included), `bookings.access.read` and
 * `bookings.intervene` (unflagged, tiers 1–2) and `bookings.settle`
 * (`financial`, tiers 1–2). 149 / 126 / 49, from `permissions.md`'s banner and
 * its matrix that day.
 *
 * The 144th is `agencies.claims.charge` (2026-10-22,
 * `FRONTEND-CHANGELOG-refund-fees-and-claims.md`): `financial`, tiers 1–2, never
 * Support — charging a damage claim to a delivery agency. 144 / 121 / 47,
 * measured with `npm run authz:matrix` on 2026-10-25. ⚠ Taken from source:
 * `permissions.md` states 144 in its prose but its `agencies` matrix has **no
 * row** for it, so the doc-diffing assertions in `permissions.types.test.ts` are
 * red until the row is added upstream and re-copied (BR-032).
 *
 * The 143rd is `money.earnings.platform.read` (2026-10-15, BR-030,
 * `FRONTEND-CHANGELOG-transactions-owner-decisions.md`): `financial`, held by
 * tier 1 alone — the owner's rule that Admin and Support see the platform's
 * commission and bargain fee as rates, never amounts, enforced by the service.
 * 143 / 120 / 47, from `permissions.md`'s re-measure that day.
 *
 * The 141st and 142nd are the COD restriction's (2026-10-10,
 * `FRONTEND-CHANGELOG-cod-restrictions.md`): `agencies.cod.restrict`
 * (`financial`) and `users.cod.restrict` (unflagged). Both are tiers 1–2 and
 * **not Support**, who reads the restriction on `agencies.read` / `users.read`
 * and cannot change it. One name covers both directions on each mount.
 * 142 / 120 / 47, measured with `npm run authz:matrix` on 2026-10-11.
 *
 * The 137th–140th are the refund queue's (2026-10-05, `refunds.md`):
 * `orders.refund.read` (every tier, unflagged), `orders.refund.request`
 * (`financial`, **every tier** — Support raises a request, which HOLDS the
 * seller's earnings and sends nothing), `orders.refund.settle_external`
 * (`financial`, tiers 1–2) and `money.earnings.clawback.write_off` (`financial`,
 * dual-controlled, tiers 1–2). 140 / 118 / 47, measured with
 * `npm run authz:matrix` that day.
 *
 * The 133rd–135th are the **`reviews`** family (2026-10-05, the 23rd —
 * `reviews.md`): `reviews.read`, `reviews.moderate` and `reviews.delete`
 * (`destructive`), **all three held by every tier**, Support included. The
 * 136th is `money.earnings.pause` (`financial`, tiers 1–2), from the
 * earnings-pauses round built beside it. 136 / 114 / 45, measured with
 * `npm run authz:matrix` that day.
 *
 * The 132nd is `money.splits.read` (2026-10-04, unflagged, **every tier,
 * Support included**) — one order's money split, `GET
 * /money/orders/:orderId/split`, which answers a vendor's *"why did I get this
 * amount?"* ticket. 132 / 110 / 42, measured with `npm run authz:matrix`.
 *
 * The 130th and 131st are the **`catalog`** family (2026-10-04, the 22nd —
 * `categories.md`): `catalog.categories.read` (every tier, Support included)
 * and `catalog.categories.manage` (`destructive`, tiers 1–2 — rename, merge and
 * delete on the shared product-category list; a merge has no undo).
 * 131 / 109 / 41, measured with `npm run authz:matrix`.
 *
 * The 129th is `users.close` (2026-10-04, `destructive`, tiers 1–2 — jovi-mall
 * ADR-A10): ask a user to close ONE role, which they confirm or decline in
 * their own app. 129 / 107 / 40, measured with `npm run authz:matrix`. ⚠ Taken
 * from source before `permissions.md` published it — the page upstream still
 * says 128 — so the doc-diffing assertions in `permissions.types.test.ts` are
 * red until it is corrected there and re-copied, exactly as on 2026-09-27.
 *
 * The 128th is `agencies.cod_limit.set` (2026-10-02, `financial`, tiers 1–2) —
 * it guards `PUT /agencies/:agencyId/cod-limit` and `POST …/cod-limit/release`,
 * which this dashboard has **no screen or service function for yet** (the
 * cod-limits changelog was not part of the round that took it). It arrived in
 * the same `permissions.md` copy as `shipments.reassign` reaching Support, so
 * it is declared to keep the vocabulary diff honest, and nothing asks for it.
 *
 * The 126th and 127th are `developer_tools.payments.read` and
 * `developer_tools.payments.set` (2026-09-30, the payment-routing switch —
 * jovi-mall ADR-A08). **Tier 1 only**, like the rest of the family, so tiers 2
 * and 3 did not move: 127 / 105 / 39, measured with `npm run authz:matrix`. Like
 * `developer_tools.maintenance.set`, neither is behind `dev_tools.enabled`.
 *
 * The 125th is `money.statements.send` (2026-09-27, account statements), held by
 * **every** tier — 125 / 105 / 39, measured with `npm run authz:matrix`. It was
 * taken from source a few hours before `permissions.md` published it; the guard
 * went red for those hours, the page was corrected upstream the same day and
 * re-copied, and the guard is green again.
 *
 * The 122nd, 123rd and 124th are `cod.triage`, `money.payouts.triage` (ADR-024,
 * served since 2026-09-16) and `users.bot_memory.reset` (2026-09-22), absorbed
 * together when `permissions.md` was re-derived from source. All three are held
 * by **every** tier, and four existing reads (`cod.overview.read`,
 * `cod.remittances.read`, `cod.deposits.read`, `money.payouts.read`) turned out
 * to have been granted to Support in code all along — so the totals moved
 * 121/101/31 → 124/104/38. The two `triage` names had waited in a
 * `permissions.pending.ts` waiting room, deleted the day they arrived here.
 *
 * The 119th, 120th and 121st are `administrators.activate`, `employees.read` and
 * `employees.employment.write`, added 2026-09-14 with ADR-023. ⚠ **All three are
 * tier 1 only, so tiers 2 and 3 are unchanged at 101 and 31** — the totals moved
 * 118/101/31 → 121/101/31, which is the shape of a change that widens only the
 * top rung. `employees` is a new family and being one IS the access control; see
 * its entries below.
 *
 * The 117th and 118th are `support.automation.lookup` and `system.automation.read`,
 * added 2026-09-07 with the `/automation` route group (ADR-022) and absorbed at
 * the 2026-09-08 doc resync. They are **two** names rather than one because the
 * Developer rung reuses `developer_tools.logs.read`, and
 * `assertGrantTableValid()` refuses that family to any tier but 1 at boot — so a
 * single name could not have expressed the three-rung ladder.
 *
 * The 115th and 116th are `files.library.read` and `files.upload`, added at
 * BR-015 (ADR-021) and absorbed at the 2026-08-26 doc resync; the 114th was
 * `files.content.read`, at BR-011. `permissions.md`'s prose lagged the matrix by
 * one for a day and was re-counted at BR-013; the guard now derives the tier
 * totals from the matrix and checks the prose against them, so the two cannot
 * drift apart again quietly.
 *
 * `†` in the comments marks the **four** that are catalogued policy with no
 * endpoint built yet. They are real grants — `/permissions/me` returns them —
 * but no screen can exist for them. They are listed again in
 * `UNROUTED_PERMISSION_NAMES` below, which is what the type system uses to keep
 * them out of navigation and gates.
 */
export const PERMISSION_NAMES = [
    // agents
    'agents.read',
    'agents.status.set',
    'agents.ban',
    'agents.kyc.review',
    'agents.tracking.set',
    'agents.tracking.read',
    'agents.cod_threshold.set',
    'agents.transfer',
    'agents.contracts.manage',

    // agencies
    'agencies.read',
    'agencies.verify',
    'agencies.deactivate',
    'agencies.reactivate',
    'agencies.cod_limit.set',
    // Switches cash on delivery off for one agency, and back on. `financial`,
    // tiers 1–2. A different control from the limit above, which is an amount.
    'agencies.cod.restrict',
    // Charges a damage claim to an agency for one parcel (2026-10-22). `financial`,
    // tiers 1–2, never Support — who reads the claims on `agencies.read`.
    'agencies.claims.charge',

    // billing
    'billing.plans.read',
    'billing.plans.manage',
    'billing.plans.delete',
    'billing.subscriptions.assign',

    // cod
    'cod.overview.read',
    'cod.remittances.read',
    'cod.remittances.confirm',
    'cod.remittances.reject',
    'cod.deposits.read',
    'cod.deposits.create',
    'cod.deposits.confirm',
    'cod.deposits.reject',
    'cod.discrepancies.read',
    'cod.discrepancies.resolve',
    'cod.holders.read',
    'cod.trust.adjust',
    'cod.triage',

    // money
    'money.earnings.read',
    // `financial`, TIER 1 ONLY (2026-10-15, BR-030) — the platform's own amounts:
    // the three `/money/earnings/platform*` reads, the platform's figures on the
    // order split and the platform's rows on `/money/transactions`. Tier 2 keeps
    // `money.earnings.read` for Accounts and Allocations.
    'money.earnings.platform.read',
    'money.payouts.read',
    'money.payouts.mark_paid',
    'money.payouts.reject',
    'money.payouts.triage',
    'money.payouts.destination.read',
    'money.payments.read',
    // Every tier, Support included (owner decision 2026-09-27). Named `send`,
    // but it covers the download as well as the email.
    'money.statements.send',
    // Every tier, Support included (2026-10-04) — one order's money split.
    'money.splits.read',
    // `financial`, tiers 1–2, never Support (2026-10-05) — pause or resume the
    // payout of an order's or booking's earnings. The reads stay on
    // `money.earnings.read`.
    'money.earnings.pause',
    // `financial`, dual-controlled ≥ 2,000,000, tiers 1–2 (2026-10-05) — forgive
    // a refund debt (`clawback`); the platform absorbs it.
    'money.earnings.clawback.write_off',

    // orders
    'orders.read',
    'orders.disputes.read',
    'orders.disputes.resolve',
    'orders.intervene',
    'orders.refund',
    // The refund queue (2026-10-05). `orders.refund` above now approves,
    // rejects, retries and resolves a refund REQUEST (dual-controlled at
    // 2,000,000); these three read it, raise it, and record a hand payment.
    'orders.refund.read',
    // `financial` and held by Support by name: raising holds the seller's
    // earnings and never sends money.
    'orders.refund.request',
    'orders.refund.settle_external',

    // support — nineteen routes since Phase 5 Part B; the whole family is routed
    'support.errors.lookup',
    'support.automation.lookup',
    'support.tickets.read',
    'support.tickets.create',
    'support.tickets.update',
    'support.tickets.assign',
    'support.tickets.lifecycle',
    'support.tickets.followers.manage',
    'support.tickets.notes.read',
    'support.tickets.notes.write',
    'support.tickets.attachments.read',
    'support.tickets.attachments.write',
    'support.reference.read',

    // content — fourteen routes at /content since Phase 5 Part A, moved off jovi-mall
    'content.articles.read',
    'content.articles.write',
    'content.articles.publish',
    'content.articles.delete',
    'content.authors.read',
    'content.authors.write',
    'content.authors.delete',

    // files — six names, all routed, and the family stopped being read-only at
    // BR-015. ⚠ **The rule this comment used to state was narrowed, in writing.**
    // The contract said twice that "wi-admin accepts no multipart bodies
    // anywhere"; ADR-021 D-2 replaces it with **wi-admin never *parses* a
    // multipart body**, which is the property that sentence was protecting.
    // `POST /files/upload` is a stream proxy: the raw body is piped through to
    // jovi-mall unread, with no `multer`, no `busboy` and no new dependency,
    // because `express.json`/`urlencoded` are content-type gated and so a
    // multipart request matches neither parser and arrives with the socket
    // untouched — which is exactly what makes it pipeable.
    // ⚠ Two consequences the old wording would have hidden. The 1 MB body limit
    // belongs to `express.json` and therefore does **not** apply on this path,
    // so the route declares a ceiling of its own — `ADMIN_UPLOAD_MAX_BYTES`,
    // 32 MiB, refused before the hop as `FILE_UPLOAD_TOO_LARGE`. And because
    // nothing is parsed there is no parsed body to validate and no field path to
    // report, so a wrong content type is `FILE_UPLOAD_NOT_MULTIPART` at 415
    // rather than a `VALIDATION_ERROR`.
    'files.resolve',
    // ⚠ Its own name, NOT `files.resolve`, and the split is load-bearing: every
    // tier holds `files.resolve` on the reasoning that resolving an id you were
    // already given discloses nothing new. That argument covers a name and a
    // size; it does not cover a photograph of somebody's front door or a
    // vendor's saleable `digital/` file. So opening bytes is a second
    // permission and the only audited read in this family — fail-closed, the
    // row committing before jovi-mall is asked. Do not fold the two together.
    'files.content.read',
    'files.orphans.read',
    // ⚠ A **listing** gets its own name, and this is the third time the mount
    // has drawn that line. `files.resolve` is grantable to every tier on a
    // single argument — the caller already holds the id, so resolving it
    // discloses nothing new — and that argument does not survive enumeration: a
    // caller who can browse never needed an id to begin with.
    // `files.orphans.read` established the rule, the media library follows it,
    // and both stop at Admin for the same reason.
    // ⚠ It is **not** audited, and the dashboard asked for the opposite. The
    // refusal is reasoned (ADR-021 D-6): ADR-006 D-5's exception test is *"the
    // output IS the disclosure"* — true of a payout destination, a live
    // position, a trail and a file's bytes, and not of a filename and a size —
    // and auditing a browse surface would bury the four real disclosures under
    // picker traffic. Adding it later is purely additive, so do not build
    // against the absence.
    'files.library.read',
    // The first **write** path for files on this service, and audited because
    // every write here is — no exception argument was needed. The row matters
    // more than most: jovi-mall stamps the file `ownerId: <X-Actor-Id>`, an id
    // in *this* service's database that it can never dereference, and it audits
    // nothing on its own side because it authenticates a **service** rather than
    // a person. This row is the only record of who uploaded it.
    // ⚠ Support holds `content.articles.write` and **not** this, so a Support
    // administrator may fix a typo in a live article and may not add a picture
    // to it. That asymmetry is deliberate — *"they can already edit the
    // article"* is precisely the argument that would widen it without anyone
    // revisiting the enumeration question.
    'files.upload',
    'files.delete',

    // messaging
    'messaging.telegram.send',

    // users
    'users.read',
    'users.update',
    'users.suspend',
    'users.sessions.revoke', // †
    'users.password.reset',
    'users.login_link.send',
    // ⚠ The one `users.*` write Support holds, on purpose: the complaint arrives
    // as a ticket and this is the remedy, and it touches nothing the platform
    // keeps about the person. Not a precedent for the writes around it.
    'users.bot_memory.reset',
    // Asks; never closes. The user confirms in their own app within 7 days, so
    // there is no confirm anywhere on this dashboard. `destructive`, tiers 1–2.
    'users.close',
    // Switches cash on delivery off for one customer, and back on. Unflagged,
    // tiers 1–2 — Support sees the restriction and cannot change it.
    'users.cod.restrict',
    // Suspend, reinstate or remove one staff member of a vendor or agency
    // (team accounts). `destructive`, tiers 1–2 — Support sees the team and
    // cannot act on it. Reinstate lifts only an ADMINISTRATOR's suspension.
    'users.team.manage',
    'users.roles.manage', // †

    // vendors
    'vendors.read',
    'vendors.kyc.review',
    'vendors.suspend',
    'vendors.products.manage',
    'vendors.settings.manage',

    // catalog — the shared product-category list (2026-10-04). Its own family:
    // a category belongs to no vendor, and a merge rewrites many vendors'
    // products at once.
    'catalog.categories.read',
    'catalog.categories.manage',
    // Service listings (2026-11-07): the review queue, the audited hidden
    // contacts, and the lead reports. Every tier holds the first five; the
    // refund moves credits and is tiers 1–2.
    'catalog.listings.read',
    'catalog.listings.contacts.read',
    'catalog.listings.review',
    'catalog.listings.suspend',
    'catalog.listings.reveals.refund',
    'catalog.listings.reveal-block',

    // reviews — product and delivery reviews (2026-10-05). Every review is
    // public the moment it is written; these are the after-the-fact rights.
    // ⚠ **All three, every tier, Support included** — `reviews.delete` is
    // `destructive` and the one name on `TIER_3_DESTRUCTIVE_ALLOWLIST`.
    'reviews.read',
    'reviews.moderate',
    'reviews.delete',

    // shipments
    'shipments.read',
    'shipments.tracking.read',
    'shipments.reassign',
    'shipments.cancel',

    // bookings — service bookings (2026-10-27), the counterpart of `orders` for
    // bookable services. `read` and `remind` are every tier, Support included.
    'bookings.read',
    // The meeting link and the vendor's instructions on the detail — no route of
    // its own. Tiers 1–2: Support learns only that a link exists.
    'bookings.access.read',
    'bookings.remind',
    // Re-check a stuck payment, withdraw a stale proposal. Tiers 1–2.
    'bookings.intervene',
    // Cancel (refunds the customer at once, no second approver), complete (the
    // vendor is paid after the hold), record cash. `financial`, tiers 1–2.
    'bookings.settle',

    // referrals — the referral program (2026-11-02). Read and decide are every
    // tier, Support included, by the owner's decision.
    'referrals.read',
    'referrals.partners.decide',
    // Let a suspended or terminated partner withdraw. `financial`, tiers 1–2.
    'referrals.partners.balance',
    // Rates, durations, the program's switch. `financial`, tier 1 only.
    'referrals.settings.write',

    // administrators
    'administrators.read',
    'administrators.create',
    'administrators.update',
    'administrators.suspend',
    'administrators.tier.set',
    'administrators.sessions.read',
    'administrators.sessions.revoke',
    'administrators.password.reset',
    'administrators.mfa.reset',
    /**
     * ⚠ **Tier 1 only, and not because activation is a senior act.** Activating
     * requires *reading the employee record*, and only tier 1 may — so an Admin
     * able to activate would be admitting a person whose file they cannot open.
     * The deliberate consequence: **a tier-2 Admin can create a Support account
     * and cannot turn it on**, so every new hire waits on a Developer.
     */
    'administrators.activate',

    // employees
    /**
     * ⚠ **The narrowest family on the service: tier 1 and the subject, and nobody
     * else at any rung** — and *being a separate family is the access control*.
     * Tier 2 holds `allInFamily('administrators')`, so a staff-record permission
     * living there would be one an Admin holds, and a colleague's salary, date of
     * birth and home address is not something an Admin may read. A boot assertion
     * refuses this family to any tier but 1.
     *
     * ⚠ **Neither name is how the subject reads their own record.** That is
     * `/employees/me`, which is *self-service* and needs no permission at all —
     * every administrator maintains their own by definition. These two are for
     * somebody else's.
     */
    'employees.read',
    /**
     * ⚠ **Narrower than its name.** It cannot touch the personal, identity,
     * address, contact or payout halves — those have no administrative write path
     * at all. An employee states their own facts; the company states its terms.
     */
    'employees.employment.write',

    // approvals
    'approvals.read',

    // permissions
    'permissions.read',

    // audit
    'audit.read',
    'audit.export',

    // notifications
    'notifications.read',
    'notifications.manage', // †

    // system
    'system.health.read',
    'system.workers.read',
    'system.outbox.read',
    'system.metrics.read',
    'system.maintenance.read',
    'system.errors.read',
    'system.automation.read',

    // developer_tools
    'developer_tools.workers.trigger',
    'developer_tools.outbox.replay',
    'developer_tools.webhooks.redeliver', // †
    'developer_tools.catalogue.vectorise',
    'developer_tools.feature_flags.read',
    'developer_tools.feature_flags.set',
    'developer_tools.config.read',
    'developer_tools.maintenance.set',
    'developer_tools.cache.flush',
    'developer_tools.logs.read',
    'developer_tools.database.inspect',
    'developer_tools.cache.inspect',
    'developer_tools.outbox.prune',
    'developer_tools.payments.read',
    'developer_tools.payments.set',
] as const;

/**
 * The four marked `†` in the matrix: **decided policy, no endpoint**.
 *
 * This list held 27 names until Phase 5 / Phase 17. All eleven `support.*`, all
 * seven `content.*`, both `files.orphans.read` and `files.delete`, and
 * `users.password.reset` are now routed; `broadcast.send`, `customers.read` and
 * `customers.suspend` were **deleted from the catalogue** rather than left
 * unrouted, which is a different kind of thing — see the note in the matrix.
 *
 * `permissions.md` § "The four † permissions" gives each survivor a reason that
 * is a **decision** rather than a backlog item: none of the four has an
 * implementation anywhere to port, so building one is new work with an open
 * design question in front of it.
 *
 * They are excluded from `RoutedPermissionName`, so naming one in a nav item or
 * a permission gate does not compile. They are *not* excluded from
 * `PermissionName`, because `/permissions/me` legitimately returns them and
 * filtering them out would misreport what the caller holds.
 */
export const UNROUTED_PERMISSION_NAMES = [
    /** jovi-mall issues stateless JWTs with no session store to delete from. */
    'users.sessions.revoke',
    /** Removing a role has no defined semantics — it strands the Store a vendor owns. */
    'users.roles.manage',
    /** Service-wide wording would block a tier-3 admin editing their *own* preferences. */
    'notifications.manage',
    /** Every webhook mount in the platform is inbound; there is nothing to replay. */
    'developer_tools.webhooks.redeliver',
] as const;

/**
 * The 24 families, in the matrix's declaration order.
 *
 * `bookings` is the 24th, added 2026-10-27 for service bookings and placed
 * after `shipments`, where `permissions.md` puts it.
 *
 * `reviews` is the 23rd, added 2026-10-05 for review moderation and placed
 * after `catalog`, where `permissions.md` puts it.
 *
 * `catalog` is the 22nd, added 2026-10-04 for the shared product-category list
 * and placed after `vendors`, where `permissions.md` puts it.
 *
 * `employees` is the 21st, added 2026-09-14 with ADR-023 and inserted after
 * `administrators` because that is where the matrix puts it — the guard diffs
 * this tuple against the document's `### ` headings in order, so the position is
 * checked rather than cosmetic.
 */
export const PERMISSION_FAMILIES = [
    'agents',
    'agencies',
    'billing',
    'cod',
    'money',
    'orders',
    'support',
    'content',
    'files',
    'messaging',
    'users',
    'vendors',
    'catalog',
    'reviews',
    'shipments',
    'bookings',
    'referrals',
    'administrators',
    'employees',
    'approvals',
    'permissions',
    'audit',
    'notifications',
    'system',
    'developer_tools',
] as const;

// ─── Types ────────────────────────────────────────────────────────────────────

/** Any of the 160. Use for what the *server* may send us. */
export type PermissionName = (typeof PERMISSION_NAMES)[number];

/** One of the four `†`. */
export type UnroutedPermissionName = (typeof UNROUTED_PERMISSION_NAMES)[number];

/**
 * The 156 that gate a real endpoint — 160 less the four `†`. **Use for what *our code* asks for** — nav
 * items, `<Can>`, `RequirePermission` — so that gating a screen on a permission
 * whose endpoint does not exist is a `tsc` error.
 */
export type RoutedPermissionName = Exclude<PermissionName, UnroutedPermissionName>;

export type PermissionFamily = (typeof PERMISSION_FAMILIES)[number];

/**
 * How to read a list of required permissions.
 *
 * `all` — holds every one. Seventeen endpoints are composite guards in this mode,
 * because they compose data from two or three domains.
 * `any` — holds at least one. Three endpoints guard this way — `GET /system/errors`
 * and both `/automation` reads — and it is also the right mode for *navigation*: a
 * section is reachable if anything in it is.
 */
export type PermissionMode = 'all' | 'any';

/** What a screen, route or affordance requires. Always routed names. */
export type PermissionRequirement = RoutedPermissionName | readonly RoutedPermissionName[];

// ─── Wire shapes ──────────────────────────────────────────────────────────────

/**
 * `GET /api/v1/permissions/me`. No permission required — "an administrator who
 * cannot discover what they may do cannot use the service".
 *
 * `permissions` is deliberately `string[]` and **not** `PermissionName[]`:
 * adding a permission is an additive, non-breaking backend change, and a client
 * that refused to parse an unknown name would break on a routine deploy. The
 * strictness belongs on the requirement side, not the wire side.
 *
 * `tier` and `tierLabel` come back alongside the set and are re-resolved on
 * every request, so they are the cheapest available check on whether the cached
 * profile has gone stale.
 */
export interface PermissionsMeResult {
    /** 24-hex ObjectId of the caller. */
    adminId: string;
    tier: AdminTier;
    /** `"Developer"` | `"Admin"` | `"Support"`, resolved server-side. */
    tierLabel: string;
    permissions: string[];
}

/**
 * One row of `GET /permissions/catalog`.
 *
 * `action` is `read | write | approve` today. **Do not `switch` exhaustively on
 * it** — treat an unknown value as unknown and render it raw, because adding an
 * enum member is an additive change that would otherwise break on deploy.
 */
export interface PermissionCatalogEntry {
    name: string;
    family: string;
    action: string;
    /** Written for an administrator, not an engineer — safe to render. */
    summary: string;
    /** Moves money, or discloses a payment destination. Never granted to Support. */
    financial: boolean;
    /** Changes who is an administrator, or what level they hold. Developer only. */
    escalation: boolean;
    /** Irreversible, or reversible only by hand. */
    destructive: boolean;
    /** Queued for a second administrator. The *predicate* is never exposed — only that one exists. */
    dualControl: boolean;
    /** Whether reads behind it are additionally narrowed row by row. */
    scoped: boolean;
    /** The build phase that owns it. Includes permissions whose endpoints are not built. */
    phase: number;
}

/** `GET /api/v1/permissions/catalog`. No permission required. */
export interface PermissionCatalog {
    families: { family: string; permissions: string[] }[];
    permissions: PermissionCatalogEntry[];
    total: number;
}

/**
 * One level's grant, from `GET /api/v1/permissions/tiers`.
 *
 * `permissions` is `string[]` and **not** `PermissionName[]`, the same asymmetry
 * `PermissionsMeResult` above establishes and for the same reason: a set we
 * *receive* must tolerate a name this build has never heard of. Do not filter a
 * rendered list against `PERMISSION_NAMES` — an unknown name is news, not noise.
 *
 * Sorted alphabetically within each level, server-side.
 */
export interface TierPermissions {
    tier: AdminTier;
    /** `"Developer"` | `"Admin"` | `"Support"`. */
    label: string;
    permissions: string[];
    total: number;
}

/**
 * `GET /api/v1/permissions/tiers` · `permissions.read`.
 *
 * **The only source of the level → permission matrix.** There is no per-
 * administrator override anywhere in this service — a level is an
 * administrator's entire authorization state — so this answers "what changes if
 * I move them" completely, and nothing in `src/` may answer it locally.
 */
export interface TierMatrix {
    tiers: TierPermissions[];
}

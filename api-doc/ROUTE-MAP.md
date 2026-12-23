# Route map — all 366 wi-admin routes

✅ **363 → 366 on 2026-12-22, MEASURED — the recipe printed `TOTAL 367`** against wi-admin's
`team-accounts` branch (`b9c4eb2`), and the three new rows were in its output by name: the new
**`/team-members`** group (the 34th — jovi-mall team accounts: suspend, reinstate or remove ONE
staff member of a vendor or agency). Permission and audit cells read from
`team/routes/team.routes.ts` and [`users.md` § Team members](admin/api/users.md). One new permission,
`users.team.manage` (`destructive`, tiers 1–2; `authz:matrix` **160 / 136 / 56**); no new composite
guard. Contract: [FRONTEND-CHANGELOG-team-accounts.md](jovi-mall/FRONTEND-CHANGELOG-team-accounts.md)
§ wi-admin dashboard. **Upstream committed on `team-accounts`, not deployed.**

✅ **351 → 363 on 2026-11-07, MEASURED — the recipe printed `TOTAL 364`**, and the twelve new rows
were in its output by name: the new **`/listings`** group (the 33rd — service listings: the review
queue, the audited hidden contacts, four review writes, and the lead reports). Permission and audit
cells read from `listings/routes/listing.routes.ts`. Contract:
[FRONTEND-CHANGELOG-service-listings.md](admin/FRONTEND-CHANGELOG-service-listings.md) ·
[`listings.md`](admin/api/listings.md). Six new permissions in the existing `catalog` family
(`authz:matrix` **159 / 135 / 56**); no new composite guard. ⚠ `catalog.listings.reveal-block` is the
first permission name with a **hyphen**. **Upstream committed on wi-admin's `informational-service`
branch (`b47d03b`, `95eb704`), not deployed.**

✅ **350 → 351 on 2026-11-03, MEASURED — the recipe printed `TOTAL 352`**, and the new row was in
its output by name: `POST /bookings/:bookingId/reminder/vendor` (`bookings.remind`, audited
`bookings.reminder.vendor`), read from `bookings/routes/booking.routes.ts`. Contract:
[FRONTEND-CHANGELOG-bookings.md](admin/FRONTEND-CHANGELOG-bookings.md). No new permission, no new
composite guard. **Upstream committed (`bfc5fbb` in wi-admin, `1ddd0cd` in jovi-mall), not deployed.**

✅ **333 → 350 on 2026-11-02, MEASURED — the recipe printed `TOTAL 351`**, and the seventeen new
rows were in its output by name. They are **the referral program**, a new **`/referrals`** group
(the 32nd): settings (read, write), the summary, rewards (list, detail), partners (list, detail,
referred accounts, rewards), seven decisions and per-partner terms. Contract:
[referrals.md](admin/api/referrals.md) ·
[FRONTEND-CHANGELOG-referrals.md](admin/FRONTEND-CHANGELOG-referrals.md). `authz:matrix` printed
**153 / 129 / 51**, measured (the `referrals` family, four names). No new composite guard. Permission
and audit cells were read from `referrals/routes/referral.routes.ts`. **Built upstream, uncommitted
in wi-admin, not deployed.** ⚠ `api/README.md` does not link the page yet.

✅ **332 → 333 on 2026-11-02, MEASURED — the recipe printed `TOTAL 334`**, and the new row was in
its output by name: `POST /refunds/:refundId/partial-return-fault` (`orders.refund`, audited
`orders.refund.partial_return_fault`), read from `refunds/routes/refund.routes.ts`. **Partial
payment** — part online, part cash at delivery; an administrator says whose fault a returned
parcel was, and that **replaces** the refund request. Contract:
[FRONTEND-CHANGELOG-partial-payment.md](admin/FRONTEND-CHANGELOG-partial-payment.md). No new
permission, no new composite guard. **Upstream committed (`9ad6fc6`, `1e4d731`), not deployed.**

✅ **319 → 332 on 2026-10-27, MEASURED — the recipe printed `TOTAL 333`**, and the thirteen new
rows were in its output by name. They are **service bookings**, a new **`/bookings`** group (the
31st): the list, the "needs attention" queue counts, the detail, the access verdict, the
service's bookable times, the activity feed, and seven writes — cancel, cancel the class,
complete, record cash, re-check payment, withdraw a proposal, resend the reminder. Contract:
[bookings.md](admin/api/bookings.md) ·
[FRONTEND-CHANGELOG-bookings.md](admin/FRONTEND-CHANGELOG-bookings.md). `authz:matrix` printed
**149 / 126 / 49**, measured (the `bookings` family, five names). **Built upstream, not
deployed.** Permission and audit cells were read from `bookings/routes/booking.routes.ts`.
`GET /bookings/:bookingId/activity` is the twenty-seventh composite guard (`all` mode,
`bookings.read` + `audit.read`) — ⚠ `permissions.md` § "Composite guards" does not list it.

✅ **315 → 319 on 2026-10-25, MEASURED — the recipe printed `TOTAL 320`**, and the four new rows
were in its output by name. They are **damage claims** (owner decision F-8, 2026-10-22), a new
**`/agency-claims`** group (the 30th): `GET /agency-claims`, `GET /agency-claims/eligibility`,
`GET /agency-claims/:claimId` (`agencies.read`) and `POST /agency-claims`
(**`agencies.claims.charge`**, `financial`, tiers 1–2 — the 144th name). Contract:
[agency-claims.md](admin/api/agency-claims.md) ·
[FRONTEND-CHANGELOG-refund-fees-and-claims.md](admin/FRONTEND-CHANGELOG-refund-fees-and-claims.md).
The four `/money/earnings/pauses` routes gained `:kind = shipment` and two audit actions
(`money.earnings.{pause,resume}_shipment`) — no new route
([FRONTEND-CHANGELOG-delivery-pause.md](admin/FRONTEND-CHANGELOG-delivery-pause.md)).
`authz:matrix` printed **144 / 121 / 47**, measured. **Committed upstream (`439bfb2`), not
deployed.** No composite guard changed. Permission and audit cells were read from
`agencies/routes/agency-claim.routes.ts`.

✅ **Still 315 on 2026-10-15, MEASURED — the recipe printed `TOTAL 316`.** BR-030 added no route;
it moved three. `GET /money/earnings/platform`, `…/platform/ledger` and `…/platform/summary` now
need **`money.earnings.platform.read`** (`financial`, tier 1 only) instead of
`money.earnings.read`, which tier 2 keeps for Accounts and Allocations. Read from the re-copied
[`money.md`](admin/api/money.md) route table and [`permissions.md`](admin/api/permissions.md);
`authz:matrix` printed **143 / 120 / 47**, measured. **Uncommitted in wi-admin, not deployed.**
Contract: [FRONTEND-CHANGELOG-transactions-owner-decisions.md](admin/FRONTEND-CHANGELOG-transactions-owner-decisions.md).
No composite guard changed. ✅ `money.md`'s three endpoint sections printed the old permission
until BR-031 corrected them the same day; re-copied.

✅ **312 → 315 on 2026-10-12, MEASURED — the recipe printed `TOTAL 316`**, and the three new rows
were in its output by name. They are **platform transactions** (BR-027 — every money movement in
one filterable list), **uncommitted** in wi-admin and **not deployed**: `GET /money/transactions`,
`GET /money/transactions/summary` and `GET /money/transactions/:kind/:id` (`/money` 28 → 31).
Contract: [transactions.md](admin/api/transactions.md) ·
[FRONTEND-CHANGELOG-platform-transactions.md](admin/FRONTEND-CHANGELOG-platform-transactions.md).
**No new permission** — `authz:matrix` is unchanged at 142 / 120 / 47. All three are `any`-mode
guards over the same five existing reads (`TRANSACTION_DOOR_PERMISSIONS`, read from
`money.routes.ts`), so the composite set is **18 `all` + 8 `any` = 26**; the detail route then
checks the kind's own reads in its handler. None is audited.

✅ **306 → 312 on 2026-10-11, MEASURED — the recipe printed `TOTAL 313`**, and the six new rows
were in its output by name. They are the **COD restriction** (an administrator switches cash on
delivery off for one customer or one agency, and back on), **uncommitted** in wi-admin and
jovi-mall and **not deployed**: `GET` · `PUT …/cod-restriction` and `POST …/cod-restriction/lift`
under both `/users/:userId` (12 → 15) and `/agencies/:agencyId` (13 → 16). Contract:
[FRONTEND-CHANGELOG-cod-restrictions.md](admin/FRONTEND-CHANGELOG-cod-restrictions.md).
`authz:matrix` printed **142 / 120 / 47** (two new names, `users.cod.restrict` and
`agencies.cod.restrict`, tiers 1–2). Each write shares its permission with its opposite and has
**its own audit action** (`…cod.restrict` / `…cod.unrestrict`); the two reads are unaudited and
ride `users.read` / `agencies.read`. No new composite guard, no dual control.

✅ **292 → 306 on 2026-10-05 (later the same day), MEASURED — the recipe printed `TOTAL 307`.**
The fourteen new rows are the **refund flow** (wi-admin plan step R8), **uncommitted** in wi-admin and
jovi-mall and **not deployed**: twelve in the new **`/refunds`** group (the 29th) — the queue, its
detail and activity, the eligibility read, raise, approve, reject, retry, settle-external,
resolve-unknown, and the proof upload and read — plus `GET /money/earnings/clawbacks` and
`POST /money/earnings/clawbacks/:ownerType/:ownerId/write-off`. Contract:
[FRONTEND-CHANGELOG-refund-flow.md](admin/FRONTEND-CHANGELOG-refund-flow.md). `authz:matrix` printed
**140 / 118 / 47** (four new names: `orders.refund.read`, `orders.refund.request`,
`orders.refund.settle_external`, `money.earnings.clawback.write_off`). Permission and audit cells
for `/refunds` were read from `refunds/routes/refund.routes.ts`; `GET /refunds/:refundId/activity`
is the twenty-third composite guard (`all` mode).

✅ **283 → 292 on 2026-10-05, MEASURED — the recipe printed `TOTAL 293`**, and the nine new rows
are two rounds that landed upstream the same day, both **uncommitted** in wi-admin and jovi-mall
and **not deployed**. Five are the new **`/reviews`** group (the 28th): `GET /reviews` and
`GET /reviews/:reviewId` (`reviews.read`), `POST …/unpublish` and `POST …/republish`
(`reviews.moderate`), and `DELETE /reviews/:reviewId` (`reviews.delete`, `destructive`, with a
JSON body) — all three permissions held by **every** tier, Support included. Contract:
[FRONTEND-CHANGELOG-reviews.md](admin/FRONTEND-CHANGELOG-reviews.md). The other four are the
earnings-pauses round under `/money/earnings/pauses`. `authz:matrix` printed **136 / 114 / 45**
(the `reviews` family, the 23rd, plus `money.earnings.pause`). Permission and audit cells for
`/reviews` were read from `reviews/routes/review.routes.ts`.

✅ **281 → 283 on 2026-10-04, MEASURED — the recipe printed `TOTAL 284`**, and the two new rows
are the money-split round: `GET /money/earnings/platform/summary` (`money.earnings.read`, a
direct read — **strict**, `from`/`to` only) and `GET /money/orders/:orderId/split` (the new
**`money.splits.read`**, every tier, Support included — delegated). `authz:matrix` printed
**132 / 110 / 42**. No new route group. Contract:
[FRONTEND-CHANGELOG-money-split.md](admin/FRONTEND-CHANGELOG-money-split.md). Upstream is
**uncommitted** in both wi-admin and jovi-mall.

✅ **278 → 281 on 2026-10-04, MEASURED — the recipe printed `TOTAL 282`**, and the three new rows
are the delivery-fee refund queue (jovi-mall ADR-A11 W-E2 / wi-admin W-G2):
`GET /money/delivery-fee-refunds` and `GET /money/delivery-fee-refunds/:refundId`
(`money.payments.read`, every tier), and `POST /money/delivery-fee-refunds/:refundId/settle`
(**`orders.refund`**, tiers 1–2 — a customer refund, never Support). No new route group and no
new permission. Contract:
[FRONTEND-CHANGELOG-customer-paid-delivery.md](admin/FRONTEND-CHANGELOG-customer-paid-delivery.md).
Upstream is **committed** (`8d3cf25`).

✅ **273 → 278 on 2026-10-04, MEASURED — the recipe printed `TOTAL 279`**, and the five new rows
are exactly the new `/categories` group (the shared product-category list): `GET /categories`
and `GET /categories/:categoryId` (`catalog.categories.read`, every tier), and `PATCH`,
`DELETE /categories/:categoryId` and `POST /categories/:categoryId/merge`
(`catalog.categories.manage`, `destructive`, tiers 1–2). A **new route group, the 27th**, and a
new permission family, the 22nd — `authz:matrix` **131 / 109 / 41**. Contract:
[FRONTEND-CHANGELOG-product-categories.md](admin/FRONTEND-CHANGELOG-product-categories.md).
⚠ Upstream is **uncommitted**.

✅ **270 → 273 on 2026-10-04, MEASURED — the recipe printed `TOTAL 274`**, and the three new rows
are exactly jovi-mall ADR-A10's role closure under `/users`: `GET /users/:userId/closure-requests`
(`users.read`) and `POST` / `DELETE /users/:userId/roles/:role/closure` (`users.close`, the 129th
permission — `authz:matrix` **129 / 107 / 40**). Contract:
[FRONTEND-CHANGELOG-role-closure.md](admin/FRONTEND-CHANGELOG-role-closure.md). ⚠ Upstream is
**uncommitted**, and `permissions.md` does not list `users.close` yet.

✅ **265 → 270 on 2026-10-03, MEASURED — the recipe printed `TOTAL 271`**, and a path-by-path
diff of its output against this table found exactly these five missing and nothing extra. Two
changes landed upstream on 2026-10-02, both **uncommitted** in `backend/admin` when this was run
and both **not deployed** (each ships after jovi-mall). Permission and audit cells were read from
`agencies/routes/agency.routes.ts` and `shipments/routes/shipment.routes.ts`.

| Added | Permission | Audit action | From |
|---|---|---|---|
| `GET /agencies/:agencyId/cod-limit` | `agencies.read` | — | [COD limits](admin/FRONTEND-CHANGELOG-cod-limits.md) |
| `PUT /agencies/:agencyId/cod-limit` | `agencies.cod_limit.set` | `agencies.cod_limit.set` | [COD limits](admin/FRONTEND-CHANGELOG-cod-limits.md) |
| `POST /agencies/:agencyId/cod-limit/release` | `agencies.cod_limit.set` | `agencies.cod_limit.release` | [COD limits](admin/FRONTEND-CHANGELOG-cod-limits.md) |
| `POST /shipments/:shipmentId/assign-agent` | `shipments.reassign` | `shipments.agent.assign` | [delivery region & force](admin/FRONTEND-CHANGELOG-delivery-region-and-force.md) |
| `POST /shipments/:shipmentId/move-agency` | `shipments.reassign` | `shipments.agency.move` | [delivery region & force](admin/FRONTEND-CHANGELOG-delivery-region-and-force.md) |

`authz:matrix` printed **128 / 106 / 40**: `agencies.cod_limit.set` is the 128th name (tiers 1–2),
and Support's 39 → 40 is the delivery-region change granting it `shipments.reassign`. ⚠ **The COD-limit
brief says 268 routes and 128 / 106 / 39** — it was written before the delivery-region change
shared the same upstream working tree; the figures here are the measured ones.
⚠ **The two `/shipments` routes have no service function in `src/` yet** — no brief covers
them for this dashboard, so the "every route has a service function" line is false until they are
built.

✅ **264 → 265 on 2026-09-30 (later the same day), MEASURED — the recipe printed `TOTAL 266`.** The one
addition is `POST /money/payouts/:payoutId/resolve-unknown`, the manual exit for a payout stuck in
`processing` with an unknown transfer outcome ([`money.md`](admin/api/money.md) § resolve-unknown).
It is `anyPermission('money.payouts.mark_paid', 'money.payouts.triage')` at the door, narrowed by
the body's `outcome` — so it is the **fifth `any`-mode guard: 17 `all` + 5 `any` = 22**. Read from
`money/routes/money.routes.ts`, **uncommitted upstream**. ⚠ `permissions.md` still says *four*
`any`-mode guards and does not name this route — the contract is behind the code. `authz:matrix`
is unchanged at **127 / 105 / 39**: no new permission, two new audit actions.

✅ **262 → 264 on 2026-09-30, MEASURED — the recipe printed `TOTAL 265`.** The two additions are
`GET` and `PUT /dev-tools/payments`, the payment-routing switch (jovi-mall ADR-A08 —
[changelog](admin/FRONTEND-CHANGELOG-payment-providers.md)). Both are **not** behind
`dev_tools.enabled`, like maintenance. `authz:matrix` printed **127 / 105 / 39**: the two new
`developer_tools.payments.*` names are tier 1 only, and `permissions.md` publishes both.

✅ **261 → 262 on 2026-09-27 (later the same day), MEASURED — the recipe printed `TOTAL 263`.**
The one addition is `POST /accounts/:ownerType/:ownerId/statements` (account statements —
[changelog](admin/FRONTEND-CHANGELOG-account-statements.md)); its permission and audit cells were
read from `accounts/routes/account.routes.ts`, **uncommitted upstream** at the time.
`authz:matrix` printed **125 / 105 / 39**, and `permissions.md` now publishes
`money.statements.send` (added upstream and re-copied the same day), so the matrix and the
contract agree at 125 / 105 / 39 — the "124" note below is the previous measurement.

⚠ **255 → 256 on 2026-09-22: `POST /agents/:agentId/cod-threshold/release`**, from the COD-pool
round ([changelog](admin/FRONTEND-CHANGELOG-agent-cod-pool-and-emergency-contact.md)). Its
permission (`agents.cod_threshold.set`, the pin's own) and its audit action
(`agents.cod_threshold.release`) were read from `agents/routes/agent.routes.ts` **while that change
was still uncommitted upstream** — so this row was READ, not measured. ✅ The change was committed
upstream (`3b66ac4`) and the 2026-09-27 run below lists the route, so its path is now measured.

✅ **256 → 261 on 2026-09-27, MEASURED — the recipe below was re-run and printed `TOTAL 262`**
(261 rows here, plus the excluded internal one), and a path-by-path diff of its output against
this table found exactly five missing and nothing extra:

| Added | Permission | Audit action | Documented in |
|---|---|---|---|
| `POST /users/:userId/bot-memory/reset` | `users.bot_memory.reset` | `users.bot_memory.reset` | [`users.md`](admin/api/users.md) — [changelog](admin/FRONTEND-CHANGELOG-bot-memory-reset.md) |
| `POST /cod/deposits/:depositId/triage` | `cod.triage` | `cod.triage` | [`cod.md`](admin/api/cod.md) |
| `POST /cod/remittances/:remittanceId/triage` | `cod.triage` | `cod.triage` | [`cod.md`](admin/api/cod.md) |
| `POST /money/payouts/:payoutId/triage` | `money.payouts.triage` | `money.payouts.triage` | [`money.md`](admin/api/money.md) |
| `POST /money/payouts/:payoutId/send` | `money.payouts.mark_paid` | `money.payouts.mark_paid` | [`money.md`](admin/api/money.md) |

The dump prints method and path only, so the permission and audit cells were **read from the
router source** (`users.routes.ts`, `cod.routes.ts`, `money.routes.ts`) the same day. The four
triage/send rows had been listed here as known-missing since 2026-09-15 and were held back only
because `permissions.md` did not yet publish `cod.triage` or `money.payouts.triage`; it does now,
so `permissions.types.ts` declares both and `route-map.test.ts` accepts the rows.

⚠ **A sixth correction, to a row that was already here: `POST /money/payouts/:payoutId/reject`
is `money.payouts.reject` or `money.payouts.triage`**, not the first alone. Source declares
`anyPermission(…)` (ADR-024 — a reviewer's rejection is the half of triage that closes a request),
and `permissions.md` now lists it as the fourth `any`-mode guard: **17 `all` + 4 `any` = 21**.
The dump could not show this — it names no permissions.

⚠ **Three more found the same day by reading SOURCE — 252 → 255, and the way they were
missed is the point.** `PATCH /auth/me/phone` and the two `/auth/me/phone/verify/*` routes are
served by `admin-identity/routes/auth.routes.ts` and were documented **nowhere**: the word "phone"
appeared in [`auth.md`](admin/api/auth.md) neither upstream nor here. A file extended *from the
contract* cannot see a route the contract omits, which is exactly what happened to the 252 below,
so their permission and audit cells were read from the router source. ✅ **Granted 2026-09-15
(BR-025 § 1)** — `auth.md` now carries all three under *"The administrator's own phone number"*,
so their *documented in* cells name the page like every other row, and the permission and audit
cells were confirmed against the manifest run recorded above.

⚠ **Extended from the contract on 2026-09-14, NOT from a router dump — 239 → 252.** Thirteen
routes arrived and each row below was transcribed from its own contract page rather than from
`routeManifest()`: the three `GET /:id/verification` reads
([`verification.md`](admin/api/verification.md) — no new route group, one hangs off each party
domain), `POST /administrators/:adminId/activate`, and the two groups ADR-023 brought,
[`/employees`](admin/api/employees.md) (7) and [`/geo`](admin/api/geo.md) (2). **The permission
and audit cells for those thirteen are therefore READ, not measured**, which is the weaker of the
two stamps this file carries — re-run the recipe below when a service is available. Permissions
are now **121 / 21 families**.

**Verified against source on 2026-09-08** — the 239 rows *then existing*, diffed row by row
against the live `routeManifest()`: method, path, permission (including all 17 `all`-mode and 3
`any`-mode composites) and audit declaration. **Zero disagreements.** The two `/health/*` probes
are outside the manifest by construction (they do not go through `defineRoute`), and the 240th
route is the excluded internal one below. `118 / 20 / 3` re-derived by executing
`npm run authz:matrix`.

> ⚠ **What this stamp does NOT cover.** The *"documented in"* column was reconciled mechanically at
> the 2026-08-24 generation and re-checked for the routes added since **only** where a page was
> read this round. The appears-in-exactly-one-page property is still unverified for those seven.

**Generated from the live router**, not transcribed. Every row's permission and audit
declaration comes from `routeManifest()` — the same structure the service asserts against at boot —
and the "documented in" column was reconciled mechanically against the pages in
[`admin/api/`](admin/api/).

> **Regenerated 2026-09-08 by diffing this table against `routeManifest()` row by row.** The
> live surface is **237 versioned routes** plus the two unversioned `/health/*` probes, which
> live in [`health.md`](admin/api/health.md) — **239** in all. `authz:matrix` reports
> **118 / 20 / 3** on the same date.
>
> ⚠ **That diff found four things wrong with this file, and one of them was a real gate defect:**
>
> | Was | Is |
> |---|---|
> | `GET /agents/:agentId/cod-allocation` gated on `agents.read` | `agents.read` **+** `agencies.read`. A nav item gated on `agents.read` alone renders a link that **403s** — the composite is declared at `agent.routes.ts` and [`agents.md`](admin/api/agents.md) had it right all along |
> | `GET /agents/:agentId/assignability` absent | Served, and documented in [`agents.md`](admin/api/agents.md). It had simply never been added here |
> | `/automation` absent | Two routes, added 2026-09-07 (ADR-022) — see below |
> | Ten `/content` rows written `:articleId` / `:authorId` | `:articleId` / `:authorId`. **Cosmetic — the URL is byte-identical**, since a path-parameter *name* is not on the wire and the value is still a slug-style key rather than an ObjectId. Corrected because this table claims to be a dump of the router |
>
> **What is NOT re-checked here is the one-page-per-route reconciliation.** The 2026-08-24
> generation established that 230 of 230 versioned routes appeared in exactly one page and that
> no documented permission disagreed with the declared one. This pass re-checked **every
> permission cell** against `routeManifest()` — one disagreed, above — but did **not** re-check
> the appears-in-exactly-one-page property for the seven routes added since.
>
> ✅ [`admin/api/README.md`](admin/api/README.md) said **230 versioned endpoints** and now says
> **237**; it was corrected on the backend side on 2026-09-08 rather than reported again.

---

## How to read this

| Column | |
|---|---|
| **Path** | relative to `http://localhost:8033/api/v1` — except `/health/*`, which is **outside** the versioned base and must not be reached by appending to it |
| **Permission** | what the route declares. `+` means **all** are required (a composite guard); **or** means any one suffices. *italics* is a non-permission gate — see below |
| **Audited** | ✅ the route declares it **records** an audit action · ◐ it **may** record one · — a read that records nothing |
| **Documented in** | the one page in `admin/api/` that specifies it |

**Non-permission gates.** Four routes are `public` (login, MFA verify, refresh — and they are
public because you cannot authenticate before you have), `self` gates only require a valid session,
and `mfa-enrolment` marks the four routes a scoped enrolment session may still reach.

**A permission is necessary, never sufficient.** Escalation rules, row-level scope and dual control
refuse independently — see [`authorization.md`](admin/api/authorization.md). A `true` from
`can()` means "offer it", not "it will work".

---

## The audit column is a contract, not a note

**Every mutation records its audit row before it answers, in the same transaction.** A `2xx` on a
write means the row committed; there is no "succeeded but unrecorded". The declaration in this
table is enforced at runtime: a route that succeeds and records none of the actions it declares
logs at `fatal`.

**Four** reads are audited, and they are the interesting ones — the output *is* the disclosure:

| Read | Why |
|---|---|
| `GET /money/payouts/:payoutId/destination` | reveals a bank account or mobile-money number |
| `GET /agents/:agentId/live-position` | reveals where a person is **right now** |
| `GET /shipments/:shipmentId/tracking-trail` | reveals where a person **has been** |
| `GET /files/:fileId/content` | reveals the bytes of a private file — a delivery-proof photograph, a vendor's saleable digital product |

⚠ **This list read "three" until 2026-09-08**; `files.content.read` has been audited since the
media-library work landed. All four are **fail-closed**: the row commits *before* the read and its
failure is not caught, so with the audit store down nothing is disclosed. See
[`TRACKING-DOORS.md`](TRACKING-DOORS.md).

---

## Reproducing this table

```bash
cd backend/admin
node -r ts-node/register/transpile-only -r dotenv/config \
    ../FRONTEND-SYNC/tools/dump-routes.js "$(pwd)/src/app.ts" | tail -1   # TOTAL 367 (2026-12-22 — team accounts)
npm run authz:matrix                                                      # 160 / 136 / 56 (2026-12-22 — team accounts)
```

✅ **`authz:matrix` and the contract agree again: 124 / 104 / 38**, re-derived from source on
2026-09-22 upstream and re-run here on 2026-09-27. It printed 123 / 103 / 37 on 2026-09-15, when
`permissions.md` still said 121 / 101 / 31 and did not name the two `triage` permissions; the
bot-memory reset is the 124th. Support's seven-permission jump is three new names plus four
COD/payout reads the code had always granted and the page had shown as withheld.

⚠ **The tool prints one more than this table holds**, always: the extra is
`POST /api/internal/automation/failures`, deliberately excluded below. So `TOTAL 266` is the
number that says *"this table is current"* — and the run on **2026-09-30 printed exactly that**.
It printed 260 on 2026-09-15, naming four routes this table then lacked. It printed 240 against 239 rows on
2026-09-08. (This block said `# TOTAL 239` until then, which made a correct run look like a
failure.)

**Run it before believing this file**, and if the number moves, this file is stale and so is
everything built from it. ⚠ **The run needs no database** — `dump-routes.js` loads `src/app.ts`
for its router tree and never connects, so a stopped `mongod` is not a reason to skip it.

---

## The 366 routes, by namespace

### `/support` — 19 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/support/tickets/` | `support.tickets.read` | — | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/` | `support.tickets.create` | ✅ support.tickets.create | [`support.md`](admin/api/support.md) |
| GET | `/support/tickets/:ticketId` | `support.tickets.read` | — | [`support.md`](admin/api/support.md) |
| PATCH | `/support/tickets/:ticketId` | `support.tickets.update` | ✅ support.tickets.update | [`support.md`](admin/api/support.md) |
| PATCH | `/support/tickets/:ticketId/assign` | `support.tickets.assign` | ✅ support.tickets.assign | [`support.md`](admin/api/support.md) |
| GET | `/support/tickets/:ticketId/attachments` | `support.tickets.attachments.read` | — | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/attachments` | `support.tickets.attachments.write` | ✅ support.tickets.attachments.attach | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/claim` | `support.tickets.assign` | ✅ support.tickets.claim | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/close` | `support.tickets.lifecycle` | ✅ support.tickets.close | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/followers` | `support.tickets.followers.manage` | ✅ support.tickets.followers.add | [`support.md`](admin/api/support.md) |
| DELETE | `/support/tickets/:ticketId/followers/:userId` | `support.tickets.followers.manage` | ✅ support.tickets.followers.remove | [`support.md`](admin/api/support.md) |
| GET | `/support/tickets/:ticketId/notes` | `support.tickets.notes.read` | — | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/notes` | `support.tickets.notes.write` | ✅ support.tickets.notes.create | [`support.md`](admin/api/support.md) |
| PATCH | `/support/tickets/:ticketId/priority` | `support.tickets.update` | ✅ support.tickets.priority.set | [`support.md`](admin/api/support.md) |
| POST | `/support/tickets/:ticketId/reopen` | `support.tickets.lifecycle` | ✅ support.tickets.reopen | [`support.md`](admin/api/support.md) |
| PATCH | `/support/tickets/:ticketId/status` | `support.tickets.update` | ✅ support.tickets.status.set | [`support.md`](admin/api/support.md) |
| DELETE | `/support/tickets/attachments/:attachmentId` | `support.tickets.attachments.write` | ✅ support.tickets.attachments.delete | [`support.md`](admin/api/support.md) |
| GET | `/support/tickets/reference/orders` | `support.reference.read` | — | [`support.md`](admin/api/support.md) |
| GET | `/support/tickets/reference/products` | `support.reference.read` | — | [`support.md`](admin/api/support.md) |

### `/administrators` — 18 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/administrators/` | `administrators.read` | — | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/` | `administrators.create` | ✅ administrators.create | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/:adminId` | `administrators.read` | — | [`administrators.md`](admin/api/administrators.md) |
| PATCH | `/administrators/:adminId` | `administrators.update` | ✅ administrators.update | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/:adminId/activity` | `audit.read` | — | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/:adminId/history` | `audit.read` | — | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/:adminId/activate` | `administrators.activate` | ◐ administrators.activate | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/:adminId/mfa-reset` | `administrators.mfa.reset` | ✅ administrators.mfa.reset | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/:adminId/password-reset` | `administrators.password.reset` | ✅ administrators.password.reset | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/:adminId/reinstate` | `administrators.suspend` | ✅ administrators.reinstate | [`administrators.md`](admin/api/administrators.md) |
| DELETE | `/administrators/:adminId/sessions` | `administrators.sessions.revoke` | ✅ administrators.sessions.revoke | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/:adminId/sessions` | `administrators.sessions.read` | — | [`administrators.md`](admin/api/administrators.md) |
| DELETE | `/administrators/:adminId/sessions/:sessionId` | `administrators.sessions.revoke` | ✅ administrators.sessions.revoke_one | [`administrators.md`](admin/api/administrators.md) |
| POST | `/administrators/:adminId/suspend` | `administrators.suspend` | ✅ administrators.suspend | [`administrators.md`](admin/api/administrators.md) |
| PUT | `/administrators/:adminId/tier` | `administrators.tier.set` | ◐ administrators.tier.set | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/me` | *self* | — | [`administrators.md`](admin/api/administrators.md) |
| PATCH | `/administrators/me` | *self* | ✅ administrators.profile.update_self | [`administrators.md`](admin/api/administrators.md) |
| GET | `/administrators/me/activity` | *self* | — | [`administrators.md`](admin/api/administrators.md) |

### `/agents` — 20 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/agents/` | `agents.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId` | `agents.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/activity` | `agents.read` + `audit.read` | — | [`agents.md`](admin/api/agents.md) |
| POST | `/agents/:agentId/ban` | `agents.ban` | ✅ agents.ban | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/cod-allocation` | `agents.read` + `agencies.read` | — | [`agents.md`](admin/api/agents.md) |
| PUT | `/agents/:agentId/cod-threshold` | `agents.cod_threshold.set` | ✅ agents.cod_threshold.set | [`agents.md`](admin/api/agents.md) |
| POST | `/agents/:agentId/cod-threshold/release` | `agents.cod_threshold.set` | ✅ agents.cod_threshold.release | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/contract-history` | `agents.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/assignability` | `agents.read` + `agencies.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/contracts` | `agents.read` + `agencies.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/eligibility` | `agents.read` | — | [`agents.md`](admin/api/agents.md) |
| PUT | `/agents/:agentId/kyc` | `agents.kyc.review` | ✅ agents.kyc.review | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/live-position` | `agents.tracking.read` | ✅ agents.tracking.position.read | [`agents.md`](admin/api/agents.md) |
| PUT | `/agents/:agentId/status` | `agents.status.set` | ✅ agents.status.set | [`agents.md`](admin/api/agents.md) |
| PUT | `/agents/:agentId/tracking` | `agents.tracking.set` | ✅ agents.tracking.set | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/tracking-policy` | `agents.read` | — | [`agents.md`](admin/api/agents.md) |
| GET | `/agents/:agentId/verification` | `agents.read` | — | [`verification.md`](admin/api/verification.md) |
| GET | `/agents/:agentId/tracking-presence` | `agents.tracking.read` | — | [`agents.md`](admin/api/agents.md) |
| POST | `/agents/:agentId/unban` | `agents.ban` | ✅ agents.unban | [`agents.md`](admin/api/agents.md) |
| POST | `/agents/transfer` | `agents.transfer` | ✅ agents.transfer | [`agents.md`](admin/api/agents.md) |

### `/system` — 17 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/system/cache` | `system.health.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/config` | `developer_tools.config.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/dependencies` | `system.health.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/errors` | `developer_tools.logs.read` **or** `system.errors.read` **or** `support.errors.lookup` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/geo-tracker` | `system.health.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/geo-tracker/metrics` | `system.metrics.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/health` | `system.health.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/integrations` | `system.health.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/maintenance` | `system.maintenance.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/metrics` | `system.metrics.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/outbox` | `system.outbox.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/platform/cache/keys` | `developer_tools.cache.inspect` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/platform/config` | `developer_tools.config.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/platform/database` | `developer_tools.database.inspect` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/platform/logs` | `developer_tools.logs.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/queues` | `system.outbox.read` | — | [`system.md`](admin/api/system.md) |
| GET | `/system/workers` | `system.workers.read` | — | [`system.md`](admin/api/system.md) |

### `/cod` — 18 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| POST | `/cod/agents/:agentId/trust-adjustment` | `cod.trust.adjust` | ✅ cod.trust.adjust | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/agents/:agentId/trust-events` | `cod.holders.read` + `agents.read` | — | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/deposits` | `cod.deposits.read` | — | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/deposits` | `cod.deposits.create` | ✅ cod.deposits.create | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/deposits/:depositId` | `cod.deposits.read` | — | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/deposits/:depositId/confirm` | `cod.deposits.confirm` | ✅ cod.deposits.confirm | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/deposits/:depositId/reject` | `cod.deposits.reject` | ✅ cod.deposits.reject | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/deposits/:depositId/triage` | `cod.triage` | ✅ cod.triage | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/discrepancies` | `cod.discrepancies.read` | — | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/discrepancies/:discrepancyId` | `cod.discrepancies.read` | — | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/discrepancies/:discrepancyId/resolve` | `cod.discrepancies.resolve` | ✅ cod.discrepancies.resolve | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/holders` | `cod.holders.read` | — | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/overview` | `cod.overview.read` | — | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/remittances` | `cod.remittances.read` | — | [`cod.md`](admin/api/cod.md) |
| GET | `/cod/remittances/:remittanceId` | `cod.remittances.read` | — | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/remittances/:remittanceId/confirm` | `cod.remittances.confirm` | ✅ cod.remittances.confirm | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/remittances/:remittanceId/reject` | `cod.remittances.reject` | ✅ cod.remittances.reject | [`cod.md`](admin/api/cod.md) |
| POST | `/cod/remittances/:remittanceId/triage` | `cod.triage` | ✅ cod.triage | [`cod.md`](admin/api/cod.md) |

### `/content` — 14 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/content/articles` | `content.articles.read` | — | [`content.md`](admin/api/content.md) |
| POST | `/content/articles` | `content.articles.write` | ✅ content.articles.create | [`content.md`](admin/api/content.md) |
| DELETE | `/content/articles/:articleId` | `content.articles.delete` | ✅ content.articles.delete | [`content.md`](admin/api/content.md) |
| GET | `/content/articles/:articleId` | `content.articles.read` | — | [`content.md`](admin/api/content.md) |
| PATCH | `/content/articles/:articleId` | `content.articles.write` | ✅ content.articles.update | [`content.md`](admin/api/content.md) |
| POST | `/content/articles/:articleId/archive` | `content.articles.publish` | ✅ content.articles.archive | [`content.md`](admin/api/content.md) |
| GET | `/content/articles/:articleId/preview` | `content.articles.read` | — | [`content.md`](admin/api/content.md) |
| POST | `/content/articles/:articleId/publish` | `content.articles.publish` | ✅ content.articles.publish | [`content.md`](admin/api/content.md) |
| POST | `/content/articles/:articleId/unpublish` | `content.articles.publish` | ✅ content.articles.unpublish | [`content.md`](admin/api/content.md) |
| GET | `/content/authors` | `content.authors.read` | — | [`content.md`](admin/api/content.md) |
| POST | `/content/authors` | `content.authors.write` | ✅ content.authors.create | [`content.md`](admin/api/content.md) |
| DELETE | `/content/authors/:authorId` | `content.authors.delete` | ✅ content.authors.delete | [`content.md`](admin/api/content.md) |
| GET | `/content/authors/:authorId` | `content.authors.read` | — | [`content.md`](admin/api/content.md) |
| PATCH | `/content/authors/:authorId` | `content.authors.write` | ✅ content.authors.update | [`content.md`](admin/api/content.md) |

### `/money` — 31 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/money/delivery-fee-refunds` | `money.payments.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/delivery-fee-refunds/:refundId` | `money.payments.read` | — | [`money.md`](admin/api/money.md) |
| POST | `/money/delivery-fee-refunds/:refundId/settle` | `orders.refund` | ✅ orders.delivery_fee_refund.settle | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/accounts` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/allocations` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/allocations/:allocationId` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/clawbacks` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| POST | `/money/earnings/clawbacks/:ownerType/:ownerId/write-off` | `money.earnings.clawback.write_off` | ✅ money.earnings.clawback.write_off_vendor / _agency / _agent | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/pauses` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/pauses/:kind/:id` | `money.earnings.read` | — | [`money.md`](admin/api/money.md) |
| POST | `/money/earnings/pauses/:kind/:id/pause` | `money.earnings.pause` | ✅ money.earnings.pause_order / _booking / _shipment | [`money.md`](admin/api/money.md) |
| POST | `/money/earnings/pauses/:kind/:id/resume` | `money.earnings.pause` | ✅ money.earnings.resume_order / _booking / _shipment | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/platform` | `money.earnings.platform.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/platform/ledger` | `money.earnings.platform.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/earnings/platform/summary` | `money.earnings.platform.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/orders/:orderId/split` | `money.splits.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payments` | `money.payments.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payments/:transactionId` | `money.payments.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payouts` | `money.payouts.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payouts/:payoutId` | `money.payouts.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payouts/:payoutId/activity` | `money.payouts.read` + `audit.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/payouts/:payoutId/destination` | `money.payouts.destination.read` | ✅ money.payouts.destination.read | [`money.md`](admin/api/money.md) |
| POST | `/money/payouts/:payoutId/mark-paid` | `money.payouts.mark_paid` | ✅ money.payouts.mark_paid | [`money.md`](admin/api/money.md) |
| POST | `/money/payouts/:payoutId/reject` | `money.payouts.reject` **or** `money.payouts.triage` | ✅ money.payouts.reject | [`money.md`](admin/api/money.md) |
| POST | `/money/payouts/:payoutId/resolve-unknown` | `money.payouts.mark_paid` **or** `money.payouts.triage` (by `outcome`) | ✅ money.payouts.resolve_unknown_paid / _failed | [`money.md`](admin/api/money.md) |
| POST | `/money/payouts/:payoutId/send` | `money.payouts.mark_paid` | ✅ money.payouts.mark_paid | [`money.md`](admin/api/money.md) |
| POST | `/money/payouts/:payoutId/triage` | `money.payouts.triage` | ✅ money.payouts.triage | [`money.md`](admin/api/money.md) |
| GET | `/money/refunds` | `money.payments.read` | — | [`money.md`](admin/api/money.md) |
| GET | `/money/transactions` | `money.payments.read` **or** `money.payouts.read` **or** `cod.deposits.read` **or** `cod.remittances.read` **or** `money.earnings.read` | — | [`transactions.md`](admin/api/transactions.md) |
| GET | `/money/transactions/:kind/:id` | `money.payments.read` **or** `money.payouts.read` **or** `cod.deposits.read` **or** `cod.remittances.read` **or** `money.earnings.read` (then the kind's own reads) | — | [`transactions.md`](admin/api/transactions.md) |
| GET | `/money/transactions/summary` | `money.payments.read` **or** `money.payouts.read` **or** `cod.deposits.read` **or** `cod.remittances.read` **or** `money.earnings.read` | — | [`transactions.md`](admin/api/transactions.md) |

### `/vendors` — 14 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/vendors/` | `vendors.read` | — | [`vendors.md`](admin/api/vendors.md) |
| GET | `/vendors/:vendorId` | `vendors.read` | — | [`vendors.md`](admin/api/vendors.md) |
| GET | `/vendors/:vendorId/activity` | `vendors.read` + `audit.read` | — | [`vendors.md`](admin/api/vendors.md) |
| GET | `/vendors/:vendorId/verification` | `vendors.read` | — | [`verification.md`](admin/api/verification.md) |
| GET | `/vendors/:vendorId/agencies` | `vendors.read` + `agencies.read` | — | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/kyc/approve` | `vendors.kyc.review` | ✅ vendors.kyc.approve | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/kyc/reject` | `vendors.kyc.review` | ✅ vendors.kyc.reject | [`vendors.md`](admin/api/vendors.md) |
| GET | `/vendors/:vendorId/products` | `vendors.read` | — | [`vendors.md`](admin/api/vendors.md) |
| GET | `/vendors/:vendorId/products/:productId` | `vendors.read` | — | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/products/:productId/restore` | `vendors.products.manage` | ✅ vendors.products.restore | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/products/:productId/suspend` | `vendors.products.manage` | ✅ vendors.products.suspend | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/restore` | `vendors.suspend` | ✅ vendors.reinstate | [`vendors.md`](admin/api/vendors.md) |
| PATCH | `/vendors/:vendorId/settings` | `vendors.settings.manage` | ✅ vendors.settings.update | [`vendors.md`](admin/api/vendors.md) |
| POST | `/vendors/:vendorId/suspend` | `vendors.suspend` | ✅ vendors.suspend | [`vendors.md`](admin/api/vendors.md) |

### `/categories` — 5 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/categories/` | `catalog.categories.read` | — | [`categories.md`](admin/api/categories.md) |
| GET | `/categories/:categoryId` | `catalog.categories.read` | — | [`categories.md`](admin/api/categories.md) |
| PATCH | `/categories/:categoryId` | `catalog.categories.manage` | ✅ catalog.categories.rename | [`categories.md`](admin/api/categories.md) |
| DELETE | `/categories/:categoryId` | `catalog.categories.manage` | ✅ catalog.categories.delete | [`categories.md`](admin/api/categories.md) |
| POST | `/categories/:categoryId/merge` | `catalog.categories.manage` | ✅ catalog.categories.merge | [`categories.md`](admin/api/categories.md) |

### `/listings` — 12 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/listings/` | `catalog.listings.read` | — | [`listings.md`](admin/api/listings.md) |
| GET | `/listings/leads/:leadId` | `catalog.listings.read` | — | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/reveals/:revealId/refund` | `catalog.listings.reveals.refund` | ✅ catalog.listings.reveals.refund | [`listings.md`](admin/api/listings.md) |
| GET | `/listings/:listingId` | `catalog.listings.read` | — | [`listings.md`](admin/api/listings.md) |
| GET | `/listings/:listingId/leads` | `catalog.listings.read` | — | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/:listingId/reveal-blocks/:customerId` | `catalog.listings.reveal-block` | ✅ catalog.listings.reveal_block | [`listings.md`](admin/api/listings.md) |
| DELETE | `/listings/:listingId/reveal-blocks/:customerId` | `catalog.listings.reveal-block` | ✅ catalog.listings.reveal_unblock | [`listings.md`](admin/api/listings.md) |
| GET | `/listings/:listingId/contacts` | `catalog.listings.contacts.read` | ✅ catalog.listings.contacts.read | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/:listingId/approve` | `catalog.listings.review` | ✅ catalog.listings.approve | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/:listingId/reject` | `catalog.listings.review` | ✅ catalog.listings.reject | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/:listingId/suspend` | `catalog.listings.suspend` | ✅ catalog.listings.suspend | [`listings.md`](admin/api/listings.md) |
| POST | `/listings/:listingId/unsuspend` | `catalog.listings.suspend` | ✅ catalog.listings.unsuspend | [`listings.md`](admin/api/listings.md) |

### `/reviews` — 5 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/reviews/` | `reviews.read` | — | [`reviews.md`](admin/api/reviews.md) |
| GET | `/reviews/:reviewId` | `reviews.read` | — | [`reviews.md`](admin/api/reviews.md) |
| POST | `/reviews/:reviewId/unpublish` | `reviews.moderate` | ✅ reviews.unpublish | [`reviews.md`](admin/api/reviews.md) |
| POST | `/reviews/:reviewId/republish` | `reviews.moderate` | ✅ reviews.republish | [`reviews.md`](admin/api/reviews.md) |
| DELETE | `/reviews/:reviewId` | `reviews.delete` | ✅ reviews.delete | [`reviews.md`](admin/api/reviews.md) |

### `/refunds` — 13 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/refunds/` | `orders.refund.read` | — | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/` | `orders.refund.request` | ✅ orders.refund.request | [`refunds.md`](admin/api/refunds.md) |
| GET | `/refunds/eligibility` | `orders.refund.request` | — | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/proofs` | `orders.refund.request` | ✅ orders.refund.proof.upload | [`refunds.md`](admin/api/refunds.md) |
| GET | `/refunds/proofs/:fileId` | `orders.refund.read` | ✅ orders.refund.proof.read | [`refunds.md`](admin/api/refunds.md) |
| GET | `/refunds/:refundId` | `orders.refund.read` | — | [`refunds.md`](admin/api/refunds.md) |
| GET | `/refunds/:refundId/activity` | `orders.refund.read` + `audit.read` | — | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/approve` | `orders.refund` | ✅ orders.refund.approve | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/reject` | `orders.refund` | ✅ orders.refund.reject | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/partial-return-fault` | `orders.refund` | ✅ orders.refund.partial_return_fault | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/retry` | `orders.refund` | ✅ orders.refund.retry | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/settle-external` | `orders.refund.settle_external` | ✅ orders.refund.settle_external | [`refunds.md`](admin/api/refunds.md) |
| POST | `/refunds/:refundId/resolve-unknown` | `orders.refund` | ✅ orders.refund.resolve_unknown | [`refunds.md`](admin/api/refunds.md) |

### `/auth` — 14 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| POST | `/auth/login` | *public* | ✅ administrators.auth.login_succeeded, administrators.auth.login_failed, administrators.auth.lockout_engaged, administrators.auth.mfa_challenged | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/logout` | *mfa-enrolment* | ✅ administrators.auth.logout | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/logout-all` | *self* | ✅ administrators.auth.logout_all | [`auth.md`](admin/api/auth.md) |
| GET | `/auth/me` | *mfa-enrolment* | — | [`auth.md`](admin/api/auth.md) |
| PATCH | `/auth/me/phone` | *self* | ✅ administrators.profile.phone_set | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/me/phone/verify/confirm` | *self* | ✅ administrators.profile.phone_verified | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/me/phone/verify/request` | *self* | ◐ administrators.profile.phone_set | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/mfa/activate` | *mfa-enrolment* | ✅ administrators.auth.mfa_activated | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/mfa/enroll` | *mfa-enrolment* | ✅ administrators.auth.mfa_enrolled | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/mfa/verify` | *public* | ✅ administrators.auth.mfa_failed, administrators.auth.login_succeeded | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/password` | *self* | ✅ administrators.auth.password_changed | [`auth.md`](admin/api/auth.md) |
| POST | `/auth/refresh` | *public* | ◐ administrators.auth.refresh_reuse_detected | [`auth.md`](admin/api/auth.md) |
| GET | `/auth/sessions` | *self* | — | [`auth.md`](admin/api/auth.md) |
| DELETE | `/auth/sessions/:sessionId` | *self* | ✅ administrators.auth.session_revoked | [`auth.md`](admin/api/auth.md) |

### `/billing` — 10 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/billing/plans` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |
| POST | `/billing/plans` | `billing.plans.manage` | ✅ billing.plans.create | [`billing.md`](admin/api/billing.md) |
| DELETE | `/billing/plans/:planId` | `billing.plans.delete` | ✅ billing.plans.delete | [`billing.md`](admin/api/billing.md) |
| GET | `/billing/plans/:planId` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |
| PATCH | `/billing/plans/:planId` | `billing.plans.manage` | ✅ billing.plans.update | [`billing.md`](admin/api/billing.md) |
| GET | `/billing/plans/:planId/subscribers` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |
| GET | `/billing/subscriptions` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |
| GET | `/billing/subscriptions/:ownerType/:ownerId` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |
| POST | `/billing/subscriptions/:ownerType/:ownerId` | `billing.subscriptions.assign` | ✅ billing.subscriptions.assign_vendor, billing.subscriptions.assign_agency, billing.subscriptions.assign_agent | [`billing.md`](admin/api/billing.md) |
| GET | `/billing/subscriptions/:subscriptionId` | `billing.plans.read` | — | [`billing.md`](admin/api/billing.md) |

### `/notifications` — 10 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/notifications/` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| POST | `/notifications/:notificationId/archive` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| PATCH | `/notifications/:notificationId/read` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| POST | `/notifications/:notificationId/unarchive` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| PATCH | `/notifications/:notificationId/unread` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| GET | `/notifications/preferences` | *self* | — | [`notifications.md`](admin/api/notifications.md) |
| PATCH | `/notifications/preferences` | *self* | ✅ notifications.preferences.update_self | [`notifications.md`](admin/api/notifications.md) |
| POST | `/notifications/read-all` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| GET | `/notifications/sources` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |
| GET | `/notifications/unread-count` | `notifications.read` | — | [`notifications.md`](admin/api/notifications.md) |

### `/orders` — 10 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/orders/` | `orders.read` | — | [`orders.md`](admin/api/orders.md) |
| GET | `/orders/:orderId` | `orders.read` | — | [`orders.md`](admin/api/orders.md) |
| GET | `/orders/:orderId/activity` | `orders.read` + `audit.read` | — | [`orders.md`](admin/api/orders.md) |
| POST | `/orders/:orderId/cancel` | `orders.intervene` | ✅ orders.cancel | [`orders.md`](admin/api/orders.md) |
| POST | `/orders/:orderId/dispatch` | `orders.intervene` | ✅ orders.dispatch | [`orders.md`](admin/api/orders.md) |
| POST | `/orders/:orderId/dispute/resolve` | `orders.disputes.resolve` | ✅ orders.disputes.resolve | [`orders.md`](admin/api/orders.md) |
| POST | `/orders/:orderId/refund` | `orders.refund` | ✅ orders.refund | [`orders.md`](admin/api/orders.md) |
| GET | `/orders/:orderId/refund-eligibility` | `orders.refund` | — | [`orders.md`](admin/api/orders.md) |
| GET | `/orders/:orderId/timeline` | `orders.read` | — | [`orders.md`](admin/api/orders.md) |
| GET | `/orders/disputes` | `orders.disputes.read` | — | [`orders.md`](admin/api/orders.md) |

### `/bookings` — 14 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/bookings/` | `bookings.read` | — | [`bookings.md`](admin/api/bookings.md) |
| GET | `/bookings/queues` | `bookings.read` | — | [`bookings.md`](admin/api/bookings.md) |
| GET | `/bookings/services/:productId/availability` | `bookings.read` | — | [`bookings.md`](admin/api/bookings.md) |
| GET | `/bookings/:bookingId` | `bookings.read` | — | [`bookings.md`](admin/api/bookings.md) |
| GET | `/bookings/:bookingId/activity` | `bookings.read` + `audit.read` | — | [`bookings.md`](admin/api/bookings.md) |
| GET | `/bookings/:bookingId/access` | `bookings.read` | — | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/cancel` | `bookings.settle` | ✅ bookings.cancel | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/session/cancel` | `bookings.settle` | ✅ bookings.cancel_session | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/complete` | `bookings.settle` | ✅ bookings.complete | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/payment/cash` | `bookings.settle` | ✅ bookings.payment.mark_cash | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/payment/recheck` | `bookings.intervene` | ✅ bookings.payment.recheck | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/proposal/withdraw` | `bookings.intervene` | ✅ bookings.proposal.withdraw | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/reminder` | `bookings.remind` | ✅ bookings.reminder.resend | [`bookings.md`](admin/api/bookings.md) |
| POST | `/bookings/:bookingId/reminder/vendor` | `bookings.remind` | ✅ bookings.reminder.vendor | [`bookings.md`](admin/api/bookings.md) |

### `/referrals` — 17 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/referrals/settings` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| PATCH | `/referrals/settings` | `referrals.settings.write` | ✅ referrals.settings.update | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/summary` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/rewards` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/rewards/:rewardId` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/partners` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/partners/:partnerId` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/partners/:partnerId/referred` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| GET | `/referrals/partners/:partnerId/rewards` | `referrals.read` | — | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/approve` | `referrals.partners.decide` | ✅ referrals.partner.approve | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/reject` | `referrals.partners.decide` | ✅ referrals.partner.reject | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/suspend` | `referrals.partners.decide` | ✅ referrals.partner.suspend | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/reinstate` | `referrals.partners.decide` | ✅ referrals.partner.reinstate | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/terminate` | `referrals.partners.decide` | ✅ referrals.partner.terminate | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/allow-reapply` | `referrals.partners.decide` | ✅ referrals.partner.allow_reapply | [`referrals.md`](admin/api/referrals.md) |
| POST | `/referrals/partners/:partnerId/release-balance` | `referrals.partners.balance` | ✅ referrals.partner.release_balance | [`referrals.md`](admin/api/referrals.md) |
| PATCH | `/referrals/partners/:partnerId/terms` | `referrals.settings.write` | ✅ referrals.partner.terms_update | [`referrals.md`](admin/api/referrals.md) |

### `/agencies` — 16 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/agencies/` | `agencies.read` | — | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId` | `agencies.read` | — | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/activity` | `agencies.read` + `audit.read` | — | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/cod-limit` | `agencies.read` | — | [`agencies.md`](admin/api/agencies.md) |
| PUT | `/agencies/:agencyId/cod-limit` | `agencies.cod_limit.set` | ✅ agencies.cod_limit.set | [`agencies.md`](admin/api/agencies.md) |
| POST | `/agencies/:agencyId/cod-limit/release` | `agencies.cod_limit.set` | ✅ agencies.cod_limit.release | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/cod-restriction` | `agencies.read` | — | [`agencies.md`](admin/api/agencies.md) |
| PUT | `/agencies/:agencyId/cod-restriction` | `agencies.cod.restrict` | ✅ agencies.cod.restrict | [`agencies.md`](admin/api/agencies.md) |
| POST | `/agencies/:agencyId/cod-restriction/lift` | `agencies.cod.restrict` | ✅ agencies.cod.unrestrict | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/agents` | `agencies.read` + `agents.read` | — | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/contract-history` | `agencies.read` | — | [`agencies.md`](admin/api/agencies.md) |
| GET | `/agencies/:agencyId/verification` | `agencies.read` | — | [`verification.md`](admin/api/verification.md) |
| POST | `/agencies/:agencyId/deactivate` | `agencies.deactivate` | ✅ agencies.deactivate | [`agencies.md`](admin/api/agencies.md) |
| POST | `/agencies/:agencyId/reactivate` | `agencies.reactivate` | ✅ agencies.reactivate | [`agencies.md`](admin/api/agencies.md) |
| POST | `/agencies/:agencyId/reject` | `agencies.verify` | ✅ agencies.reject | [`agencies.md`](admin/api/agencies.md) |
| POST | `/agencies/:agencyId/verify` | `agencies.verify` | ✅ agencies.verify | [`agencies.md`](admin/api/agencies.md) |

### `/agency-claims` — 4 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/agency-claims/` | `agencies.read` | — | [`agency-claims.md`](admin/api/agency-claims.md) |
| POST | `/agency-claims/` | `agencies.claims.charge` | ✅ agencies.claims.charge | [`agency-claims.md`](admin/api/agency-claims.md) |
| GET | `/agency-claims/:claimId` | `agencies.read` | — | [`agency-claims.md`](admin/api/agency-claims.md) |
| GET | `/agency-claims/eligibility` | `agencies.read` | — | [`agency-claims.md`](admin/api/agency-claims.md) |

### `/dev-tools` — 11 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| POST | `/dev-tools/cache/flush` | `developer_tools.cache.flush` | ✅ developer_tools.cache.flush | [`dev-tools.md`](admin/api/dev-tools.md) |
| POST | `/dev-tools/catalogue/vectorise` | `developer_tools.catalogue.vectorise` | ✅ developer_tools.catalogue.vectorise | [`dev-tools.md`](admin/api/dev-tools.md) |
| GET | `/dev-tools/feature-flags` | `developer_tools.feature_flags.read` | — | [`dev-tools.md`](admin/api/dev-tools.md) |
| PUT | `/dev-tools/feature-flags/:flag` | `developer_tools.feature_flags.set` | ✅ developer_tools.feature_flags.set | [`dev-tools.md`](admin/api/dev-tools.md) |
| PUT | `/dev-tools/maintenance` | `developer_tools.maintenance.set` | ✅ developer_tools.maintenance.set | [`dev-tools.md`](admin/api/dev-tools.md) |
| POST | `/dev-tools/outbox/prune` | `developer_tools.outbox.prune` | ✅ developer_tools.outbox.prune | [`dev-tools.md`](admin/api/dev-tools.md) |
| POST | `/dev-tools/outbox/replay` | `developer_tools.outbox.replay` | ✅ developer_tools.outbox.replay | [`dev-tools.md`](admin/api/dev-tools.md) |
| GET | `/dev-tools/payments` | `developer_tools.payments.read` | — | [`dev-tools.md`](admin/api/dev-tools.md) |
| PUT | `/dev-tools/payments` | `developer_tools.payments.set` | ✅ developer_tools.payments.set | [`dev-tools.md`](admin/api/dev-tools.md) |
| GET | `/dev-tools/workers` | `system.workers.read` | — | [`dev-tools.md`](admin/api/dev-tools.md) |
| POST | `/dev-tools/workers/:workerKey/run` | `developer_tools.workers.trigger` | ✅ developer_tools.workers.trigger | [`dev-tools.md`](admin/api/dev-tools.md) |

### `/shipments` — 10 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/shipments/` | `shipments.read` | — | [`shipments.md`](admin/api/shipments.md) |
| GET | `/shipments/:shipmentId` | `shipments.read` | — | [`shipments.md`](admin/api/shipments.md) |
| POST | `/shipments/:shipmentId/assign-agent` | `shipments.reassign` | ✅ shipments.agent.assign | [`shipments.md`](admin/api/shipments.md) |
| GET | `/shipments/:shipmentId/activity` | `shipments.read` + `audit.read` | — | [`shipments.md`](admin/api/shipments.md) |
| POST | `/shipments/:shipmentId/cancel` | `shipments.cancel` | ✅ shipments.cancel | [`shipments.md`](admin/api/shipments.md) |
| GET | `/shipments/:shipmentId/offers` | `shipments.read` + `agents.read` | — | [`shipments.md`](admin/api/shipments.md) |
| POST | `/shipments/:shipmentId/move-agency` | `shipments.reassign` | ✅ shipments.agency.move | [`shipments.md`](admin/api/shipments.md) |
| POST | `/shipments/:shipmentId/reassign` | `shipments.reassign` | ✅ shipments.reassign | [`shipments.md`](admin/api/shipments.md) |
| GET | `/shipments/:shipmentId/tracking-events` | `shipments.tracking.read` | — | [`shipments.md`](admin/api/shipments.md) |
| GET | `/shipments/:shipmentId/tracking-trail` | `shipments.tracking.read` | ✅ shipments.tracking.trail.read | [`shipments.md`](admin/api/shipments.md) |

### `/users` — 15 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/users/` | `users.read` | — | [`users.md`](admin/api/users.md) |
| GET | `/users/:userId` | `users.read` | — | [`users.md`](admin/api/users.md) |
| PATCH | `/users/:userId` | `users.update` | ✅ users.update | [`users.md`](admin/api/users.md) |
| GET | `/users/:userId/activity` | `users.read` + `audit.read` | — | [`users.md`](admin/api/users.md) |
| GET | `/users/:userId/closure-requests` | `users.read` | — | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/bot-memory/reset` | `users.bot_memory.reset` | ✅ users.bot_memory.reset | [`users.md`](admin/api/users.md) |
| GET | `/users/:userId/cod-restriction` | `users.read` | — | [`users.md`](admin/api/users.md) |
| PUT | `/users/:userId/cod-restriction` | `users.cod.restrict` | ✅ users.cod.restrict | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/cod-restriction/lift` | `users.cod.restrict` | ✅ users.cod.unrestrict | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/login-link` | `users.login_link.send` | ✅ users.login_link.send | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/password-reset-link` | `users.password.reset` | ✅ users.password_reset_link.send | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/restore` | `users.suspend` | ✅ users.reinstate | [`users.md`](admin/api/users.md) |
| DELETE | `/users/:userId/roles/:role/closure` | `users.close` | ✅ users.close.cancel | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/roles/:role/closure` | `users.close` | ✅ users.close.request | [`users.md`](admin/api/users.md) |
| POST | `/users/:userId/suspend` | `users.suspend` | ✅ users.suspend | [`users.md`](admin/api/users.md) |

### `/team-members` — 3 routes

Added 2026-11-30 upstream (jovi-mall team accounts, WP-12), its own mount. `:memberId` is a
`team.members[].id` from a vendor / agency detail or a `teamMemberships[].memberId` from a user
detail. All three are delegated, strict, and take `{ reason }` (3–500), which the business owner reads.

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| POST | `/team-members/:memberId/reinstate` | `users.team.manage` | ✅ users.team.reinstate | [`users.md`](admin/api/users.md) |
| POST | `/team-members/:memberId/remove` | `users.team.manage` | ✅ users.team.remove | [`users.md`](admin/api/users.md) |
| POST | `/team-members/:memberId/suspend` | `users.team.manage` | ✅ users.team.suspend | [`users.md`](admin/api/users.md) |

### `/audit` — 7 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/audit/` | `audit.read` | — | [`audit.md`](admin/api/audit.md) |
| GET | `/audit/:auditId` | `audit.read` | — | [`audit.md`](admin/api/audit.md) |
| GET | `/audit/actions` | `audit.read` | — | [`audit.md`](admin/api/audit.md) |
| GET | `/audit/exports` | `audit.export` | — | [`audit.md`](admin/api/audit.md) |
| POST | `/audit/exports` | `audit.export` | ✅ audit.export | [`audit.md`](admin/api/audit.md) |
| GET | `/audit/exports/:exportId` | `audit.export` | — | [`audit.md`](admin/api/audit.md) |
| GET | `/audit/exports/:exportId/download` | `audit.export` | — | [`audit.md`](admin/api/audit.md) |

### `/accounts` — 6 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/accounts/:ownerType/:ownerId` | `money.earnings.read` + `billing.plans.read` + `cod.overview.read` | — | [`accounts.md`](admin/api/accounts.md) |
| GET | `/accounts/:ownerType/:ownerId/activity` | `money.earnings.read` + `billing.plans.read` | — | [`accounts.md`](admin/api/accounts.md) |
| GET | `/accounts/:ownerType/:ownerId/cash-ledger` | `cod.overview.read` | — | [`accounts.md`](admin/api/accounts.md) |
| GET | `/accounts/:ownerType/:ownerId/credits` | `billing.plans.read` | — | [`accounts.md`](admin/api/accounts.md) |
| GET | `/accounts/:ownerType/:ownerId/payouts` | `money.payouts.read` | — | [`accounts.md`](admin/api/accounts.md) |
| POST | `/accounts/:ownerType/:ownerId/statements` | `money.statements.send` | ✅ money.statements.send_vendor, money.statements.send_agency, money.statements.send_agent | [`accounts.md`](admin/api/accounts.md) |

### `/approvals` — 5 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/approvals/` | `approvals.read` | — | [`authorization.md`](admin/api/authorization.md) |
| DELETE | `/approvals/:approvalId` | *self* | ✅ approvals.withdrawn | [`authorization.md`](admin/api/authorization.md) |
| GET | `/approvals/:approvalId` | `approvals.read` | — | [`authorization.md`](admin/api/authorization.md) |
| POST | `/approvals/:approvalId/approve` | *self* | ◐ dynamic | [`authorization.md`](admin/api/authorization.md) |
| POST | `/approvals/:approvalId/reject` | *self* | ✅ approvals.rejected | [`authorization.md`](admin/api/authorization.md) |

### `/contracts` — 4 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/contracts/:contractId` | `agencies.read` + `agents.read` | — | [`contracts.md`](admin/api/contracts.md) |
| POST | `/contracts/:contractId/reinstate` | `agents.contracts.manage` | ✅ agents.contracts.reinstate | [`contracts.md`](admin/api/contracts.md) |
| POST | `/contracts/:contractId/suspend` | `agents.contracts.manage` | ✅ agents.contracts.suspend | [`contracts.md`](admin/api/contracts.md) |
| POST | `/contracts/:contractId/terminate` | `agents.contracts.manage` | ✅ agents.contracts.terminate | [`contracts.md`](admin/api/contracts.md) |

### `/employees` — 7 routes

**Added 2026-09-14 (ADR-023).** ⚠ **The narrowest surface on the service, and the only route
group with no listing route at any tier.** Five routes are *self* — every administrator
maintains their own record — and the two that read or write somebody *else's* are tier 1 only,
refused to any other rung by a **boot assertion** rather than by a grant table. There is no
`GET /employees` and no delete; a listing is how somebody asks *"show me every salary"*, and
departure is `employment.endedOn`.

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/employees/me` | *self* | — | [`employees.md`](admin/api/employees.md) |
| PATCH | `/employees/me` | *self* | ✅ employees.record.update_self | [`employees.md`](admin/api/employees.md) |
| PUT | `/employees/me/avatar` | *self* | ✅ employees.avatar.set | [`employees.md`](admin/api/employees.md) |
| POST | `/employees/me/documents/:slot` | *self* | ✅ employees.documents.upload, employees.documents.attach | [`employees.md`](admin/api/employees.md) |
| DELETE | `/employees/me/documents/:slot/:fileId` | *self* | ✅ employees.documents.detach | [`employees.md`](admin/api/employees.md) |
| GET | `/employees/:adminId` | `employees.read` | — | [`employees.md`](admin/api/employees.md) |
| PATCH | `/employees/:adminId/employment` | `employees.employment.write` | ✅ employees.employment.update | [`employees.md`](admin/api/employees.md) |

### `/geo` — 2 routes

**Added 2026-09-14 (ADR-023).** ⚠ **No permission, and that is a decision.** These act on no
identity at all — a public gazetteer read through a third-party geocoder, touching no platform
data and no person — so there is no subject to grade by, and an invented permission is one
somebody later grants to a tier for the wrong reason. Both are reachable by a `pending`
administrator, who cannot finish their employee record otherwise. Not audited: what gets
recorded is the address somebody **stores**, by the audited write that stores it.

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/geo/search` | *self* | — | [`geo.md`](admin/api/geo.md) |
| GET | `/geo/reverse` | *self* | — | [`geo.md`](admin/api/geo.md) |

### `/files` — 7 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/files/` | `files.resolve` | — | [`files.md`](admin/api/files.md) |
| GET | `/files/:fileId` | `files.resolve` | — | [`files.md`](admin/api/files.md) |
| GET | `/files/:fileId/content` | `files.content.read` | ✅ files.content.read | [`files.md`](admin/api/files.md) |
| DELETE | `/files/:fileId/permanent` | `files.delete` | ✅ files.delete | [`files.md`](admin/api/files.md) |
| GET | `/files/orphans` | `files.orphans.read` | — | [`files.md`](admin/api/files.md) |
| GET | `/files/library` | `files.library.read` | — | [`files.md`](admin/api/files.md) |
| POST | `/files/upload` | `files.upload` | ✅ files.upload | [`files.md`](admin/api/files.md) |

### `/permissions` — 3 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/permissions/catalog` | *self* | — | [`authorization.md`](admin/api/authorization.md) |
| GET | `/permissions/me` | *self* | — | [`authorization.md`](admin/api/authorization.md) |
| GET | `/permissions/tiers` | `permissions.read` | — | [`authorization.md`](admin/api/authorization.md) |

### `/health` — 2 routes

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/health/live` | *unversioned* | — | [`health.md`](admin/api/health.md) |
| GET | `/health/ready` | *unversioned* | — | [`health.md`](admin/api/health.md) |

### `/automation` — 2 routes

Added 2026-09-07 (ADR-022). Both are `any`-mode guards returning a **different projection per
tier**, so the permission decides how much of the answer you see rather than whether you get one.

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| GET | `/automation/failures` | `developer_tools.logs.read` **or** `system.automation.read` **or** `support.automation.lookup` | — | [`automation.md`](admin/api/automation.md) |
| GET | `/automation/summary` | `developer_tools.logs.read` **or** `system.automation.read` **or** `support.automation.lookup` | — | [`automation.md`](admin/api/automation.md) |

> ⚠ **There is a 240th route, and it is deliberately not in this table.**
> `POST /api/internal/automation/failures` is outside `/api/v1`, answers to a shared secret
> rather than to an administrator, and is the n8n automation layer's own reporting door. **The
> dashboard must never call it.**

### `/messaging` — 1 route

| Method | Path | Permission | Audited | Documented in |
|---|---|---|---|---|
| POST | `/messaging/telegram` | `messaging.telegram.send` | ✅ messaging.telegram.send | [`messaging.md`](admin/api/messaging.md) |

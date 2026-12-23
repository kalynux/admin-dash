/**
 * `api-doc/ROUTE-MAP.md`, parsed and checked against itself and against the
 * permission vocabulary.
 *
 * ── Why this exists ──────────────────────────────────────────────────────────
 * The 2026-09-08 resync added a whole route group (`/automation`), a route
 * (`GET /agents/:agentId/assignability`), and **changed the guard on one that
 * was already built** — `GET /agents/:agentId/cod-allocation` went from
 * `agents.read` to `agents.read` + `agencies.read`. Two guards in this
 * repository parse `api-doc/` and both stayed silent, correctly: one covers the
 * permission *vocabulary* and the other the *error* registry, and neither has
 * anything to say about routes.
 *
 * So the arrival of a route group was invisible to the suite. This is the file
 * that makes it visible.
 *
 * ── What it does NOT claim ───────────────────────────────────────────────────
 * ⚠ **This proves the document is internally consistent, not that it matches
 * the service.** Only `routeManifest()` can say that, and it lives in
 * `backend/admin`. `ROUTE-MAP.md` is generated from that manifest, so a stale
 * *file* still passes every assertion here — which is why the file's own
 * "Reproducing this table" recipe stays the authority. What this catches is the
 * cheaper and commoner failure: the document being re-copied and **nobody in
 * `src/` noticing**.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { PERMISSION_NAMES } from './permissions.types';

const doc = readFileSync(
    resolve(dirname(fileURLToPath(import.meta.url)), '../../api-doc/ROUTE-MAP.md'),
    'utf8',
);

/** `### \`/support\` — 19 routes` — the singular "route" is real (`/messaging`). */
const NAMESPACE = /^### `(\/[a-z-]+)` — (\d+) routes?$/gm;

/** A table row: `| GET | \`/path\` | \`perm\` | … |`. */
const ROW = /^\| (GET|POST|PUT|PATCH|DELETE) \| `([^`]+)` \|([^|]*)\|/gm;

interface Namespace {
    name: string;
    declared: number;
    rows: { method: string; path: string; permissionCell: string }[];
}

/**
 * Split the document at its `###` namespace headings and read each table.
 *
 * Sliced by heading offset rather than by a single sweep, so a row can be
 * attributed to the section it is under — the whole point is to report *which*
 * namespace disagrees.
 */
function parseNamespaces(): Namespace[] {
    const headings = [...doc.matchAll(NAMESPACE)];

    return headings.map((heading, index) => {
        const start = heading.index + heading[0].length;
        const end = index + 1 < headings.length ? headings[index + 1].index : doc.length;
        const body = doc.slice(start, end);

        return {
            name: heading[1],
            declared: Number(heading[2]),
            rows: [...body.matchAll(ROW)].map((row) => ({
                method: row[1],
                path: row[2],
                permissionCell: row[3].trim(),
            })),
        };
    });
}

const namespaces = parseNamespaces();

const permissionsDoc = readFileSync(
    resolve(dirname(fileURLToPath(import.meta.url)), '../../api-doc/admin/api/permissions.md'),
    'utf8',
);
const totalDeclared = namespaces.reduce((sum, ns) => sum + ns.declared, 0);

describe('ROUTE-MAP.md parses', () => {
    it('finds the namespace sections at all', () => {
        // Anti-vacuity: every assertion below compares against these, and a
        // parser that matched nothing would make all of them trivially true.
        expect(namespaces.length).toBeGreaterThan(20);
        expect(namespaces.map((ns) => ns.name)).toContain('/support');
    });

    it('counts the rows each section says it holds', () => {
        const disagreements = namespaces
            .filter((ns) => ns.rows.length !== ns.declared)
            .map((ns) => `${ns.name}: heading says ${ns.declared}, table holds ${ns.rows.length}`);

        expect(disagreements, 'namespace headings that disagree with their own tables').toEqual([]);
    });
});

describe('the route total is the sum of its parts', () => {
    it('agrees with both headings that state it', () => {
        // The title and the "by namespace" heading are written by hand and have
        // disagreed with the table before — the file records the total reading
        // 233 here and 236 in the index while the real figure was 239.
        expect(doc, 'the document title').toContain(
            `# Route map — all ${totalDeclared} wi-admin routes`,
        );
        expect(doc, 'the "by namespace" heading').toContain(
            `## The ${totalDeclared} routes, by namespace`,
        );
    });

    it('holds the 312 routes on the service as of 2026-10-11', () => {
        // Pinned deliberately, and it is the assertion that fires when the
        // backend ships a route group. A change here is not a failure to fix by
        // editing this number: it means a route arrived, and something in `src/`
        // may now need a service function, a nav entry or a wider guard.
        //
        // ⚠ It fired on 2026-09-14 and thirteen routes had arrived: the three
        // `GET /:id/verification` reads (no new route group — one hangs off each
        // party domain), `POST /administrators/:adminId/activate`, and the two
        // new groups ADR-023 brought, `/employees` (7) and `/geo` (2). 239 → 252.
        //
        // ⚠ Then three MORE the same day, and this assertion could not have fired
        // for them: `PATCH /auth/me/phone` and the two `/auth/me/phone/verify/*`
        // routes are in `auth.routes.ts` and in **no contract page at all**, so a
        // route map extended from the contract never saw them and the total it
        // declared never moved. **This test pins the map against itself, not
        // against the router** — it catches a route the docs gained, never one
        // they omit. Only `routeManifest()` closes that, which is what the map's
        // own recipe is for. 252 → 255; BR-025 asks for the page.
        //
        // ⚠ 255 → 256 on 2026-09-22: `POST /agents/:agentId/cod-threshold/release`,
        // the COD-pool round. It arrived with a changelog page, which is the
        // direction this assertion can see.
        //
        // ⚠ 256 → 261 on 2026-09-27, and measured: `dump-routes.js` printed
        // `TOTAL 262` (the extra is the excluded internal route). The bot-memory
        // reset, plus ADR-024's two COD triage routes and the payout triage and
        // send — those four had waited since 2026-09-15 for `permissions.md` to
        // publish `cod.triage` and `money.payouts.triage`.
        //
        // ⚠ 261 → 262 later on 2026-09-27, measured (`TOTAL 263`): the account
        // statement, `POST /accounts/:ownerType/:ownerId/statements`.
        //
        // ⚠ 262 → 264 on 2026-09-30, measured (`TOTAL 265`): `GET` and
        // `PUT /dev-tools/payments`, the payment-routing switch.
        //
        // ⚠ 264 → 265 later on 2026-09-30, measured (`TOTAL 266`):
        // `POST /money/payouts/:payoutId/resolve-unknown`.
        //
        // ⚠ 265 → 270 on 2026-10-03, measured (`TOTAL 271`), from two 2026-10-02
        // changes still uncommitted upstream: the agency COD limit (`GET`/`PUT
        // /agencies/:agencyId/cod-limit`, `POST …/release`) and the delivery-region
        // round's `POST /shipments/:shipmentId/{assign-agent,move-agency}`.
        //
        // ⚠ 270 → 273 on 2026-10-04, measured (`TOTAL 274`): role closure —
        // `GET /users/:userId/closure-requests` and `POST`/`DELETE
        // /users/:userId/roles/:role/closure` (jovi-mall ADR-A10, `users.close`).
        //
        // ⚠ 273 → 278 the same day, measured (`TOTAL 279`): the new `/categories`
        // group — two reads on `catalog.categories.read`, rename/merge/delete on
        // `catalog.categories.manage`.
        //
        // ⚠ 278 → 281 later that day, measured (`TOTAL 282`): the delivery-fee
        // refund queue — two reads on `money.payments.read` and the settle on
        // `orders.refund` (jovi-mall ADR-A11 W-E2, customer-paid delivery).
        //
        // ⚠ 281 → 283 the same day, measured (`TOTAL 284`): the money-split round —
        // `GET /money/earnings/platform/summary` (`money.earnings.read`, strict) and
        // `GET /money/orders/:orderId/split` (the new `money.splits.read`, every tier).
        //
        // ⚠ 283 → 292 on 2026-10-05, measured (`TOTAL 293`), two rounds at once: the
        // new `/reviews` group (5 — list, detail, unpublish, republish, delete on
        // `reviews.*`) and the four `/money/earnings/pauses` routes.
        //
        // ⚠ 292 → 306 later on 2026-10-05, measured (`TOTAL 307`): the refund flow —
        // the new `/refunds` group (12: queue, detail, activity, eligibility, raise,
        // approve, reject, retry, settle-external, resolve-unknown, proof upload and
        // read) and the two `/money/earnings/clawbacks` routes (refund debt).
        //
        // ⚠ 306 → 312 on 2026-10-11, measured (`TOTAL 313`): the COD restriction —
        // `GET` · `PUT …/cod-restriction` and `POST …/cod-restriction/lift` under both
        // `/users/:userId` (12 → 15) and `/agencies/:agencyId` (13 → 16).
        //
        // ⚠ 312 → 315 on 2026-10-12, measured (`TOTAL 316`): platform transactions —
        // `GET /money/transactions`, `…/summary` and `…/:kind/:id` (`/money` 28 → 31).
        //
        // ⚠ 315 → 319 on 2026-10-25, measured (`TOTAL 320`): damage claims — the new
        // `/agency-claims` group (list, eligibility, detail, charge).
        //
        // ⚠ 319 → 332 on 2026-10-27, measured (`TOTAL 333`): service bookings — the
        // new `/bookings` group (13: list, queues, detail, access, availability,
        // activity, and seven writes).
        //
        // ⚠ 332 → 333 on 2026-11-02, measured (`TOTAL 334`): partial payment —
        // `POST /refunds/:refundId/partial-return-fault` (`/refunds` 12 → 13).
        //
        // ⚠ 333 → 350 on 2026-11-02, measured (`TOTAL 351`): the referral program — the
        // new `/referrals` group (17: settings, summary, rewards, partners, seven
        // decisions and per-partner terms).
        //
        // ⚠ 350 → 351 on 2026-11-03, measured (`TOTAL 352`):
        // `POST /bookings/:bookingId/reminder/vendor` (`/bookings` 13 → 14).
        //
        // ⚠ 351 → 363 on 2026-11-07, measured (`TOTAL 364`): service listings — the
        // new `/listings` group (12: the queue, the detail, the audited contacts, four
        // review writes, the leads, one lead, the refund, block and lift). ⚠ The
        // name `catalog.listings.reveal-block` has a HYPHEN, so the permission
        // regexes in this file learned `-` in the same change — before it, that cell
        // matched nothing and was silently skipped.
        //
        // ⚠ 363 → 366 on 2026-12-22, measured (`TOTAL 367`, wi-admin `team-accounts`
        // at `b9c4eb2`): the new `/team-members` group (the 34th) — suspend, reinstate
        // and remove one staff member of a vendor or agency, all on `users.team.manage`.
        expect(totalDeclared).toBe(366);
    });
});

describe('every permission the route map names is one we declare', () => {
    /**
     * Permission cells are either backticked names, or an italic access kind
     * (`*self*`, `*public*`, `*mfa-enrolment*`, `*unversioned*`), or `—`.
     * A composite reads `` `a.b.c` + `d.e.f` `` or `` `a` **or** `b` ``.
     */
    const named = new Set(
        namespaces.flatMap((ns) =>
            ns.rows.flatMap((row) =>
                [...row.permissionCell.matchAll(/`([a-z_]+(?:\.[a-z_-]+)+)`/g)].map((m) => m[1]),
            ),
        ),
    );

    it('finds permissions at all', () => {
        expect(named.size).toBeGreaterThan(50);
    });

    it('names nothing absent from PERMISSION_NAMES', () => {
        const declared = new Set<string>(PERMISSION_NAMES);
        const unknown = [...named].filter((name) => !declared.has(name)).sort();

        expect(
            unknown,
            'permissions the route map gates a route on that permissions.types.ts does not declare',
        ).toEqual([]);
    });
});

describe('the composite guards, as the route map declares them', () => {
    /**
     * A row whose permission cell names two or more permissions.
     *
     * ⚠ **This is the check that would have caught the `cod-allocation`
     * defect.** That route was gated on `agents.read` alone in the document and
     * in this dashboard, and needs `agents.read` + `agencies.read`; the resync
     * called it *"a real gate defect"* and noted that a nav item built on the
     * documented value renders a link that 403s. Pinning the set means the next
     * one arrives as a named failure rather than as a support ticket.
     */
    const composite = namespaces
        .flatMap((ns) => ns.rows)
        .filter(
            (row) => [...row.permissionCell.matchAll(/`[a-z_]+(?:\.[a-z_-]+)+`/g)].length > 1,
        )
        .map((row) => `${row.method} ${row.path}`)
        .sort();

    it('is exactly the twenty-seven the service declares', () => {
        // Seventeen `all`-mode plus five `any`-mode. That count has been stale
        // four separate times — "Thirteen", then "fourteen plus the any-mode
        // one", then "fifteen … sixteen in all", then "three any-mode … twenty"
        // until `POST /money/payouts/:payoutId/reject` was found to accept
        // `money.payouts.triage` too (ADR-024) — which is why the document says
        // to derive it.
        //
        // ⚠ The fifth is `resolve-unknown` (2026-09-30), read from
        // `money.routes.ts`: `permissions.md` § "Composite guards" still says
        // four and does not list it, so this is the service's figure and the
        // page is behind.
        //
        // ⚠ The twenty-third (`all` mode) is `GET /refunds/:refundId/activity`
        // (2026-10-05): `orders.refund.read` + `audit.read`, the payout-activity rule.
        //
        // ⚠ Twenty-four to twenty-six (all `any` mode) are the three
        // `/money/transactions` reads (2026-10-12, BR-027): the route has no
        // permission of its own and opens on any one of five existing reads, so
        // 18 `all` + 8 `any`. Read from `money.routes.ts`.
        //
        // ⚠ The twenty-seventh (`all` mode) is `GET /bookings/:bookingId/activity`
        // (2026-10-27): `bookings.read` + `audit.read`, read from
        // `booking.routes.ts`. `permissions.md` § "Composite guards" does not list
        // it, so 19 `all` + 8 `any` is the service's figure and the page is behind.
        expect(composite).toEqual([
            'GET /accounts/:ownerType/:ownerId',
            'GET /accounts/:ownerType/:ownerId/activity',
            'GET /agencies/:agencyId/activity',
            'GET /agencies/:agencyId/agents',
            'GET /agents/:agentId/activity',
            'GET /agents/:agentId/assignability',
            'GET /agents/:agentId/cod-allocation',
            'GET /agents/:agentId/contracts',
            'GET /automation/failures',
            'GET /automation/summary',
            'GET /bookings/:bookingId/activity',
            'GET /cod/agents/:agentId/trust-events',
            'GET /contracts/:contractId',
            'GET /money/payouts/:payoutId/activity',
            'GET /money/transactions',
            'GET /money/transactions/:kind/:id',
            'GET /money/transactions/summary',
            'GET /orders/:orderId/activity',
            'GET /refunds/:refundId/activity',
            'GET /shipments/:shipmentId/activity',
            'GET /shipments/:shipmentId/offers',
            'GET /system/errors',
            'GET /users/:userId/activity',
            'GET /vendors/:vendorId/activity',
            'GET /vendors/:vendorId/agencies',
            'POST /money/payouts/:payoutId/reject',
            'POST /money/payouts/:payoutId/resolve-unknown',
        ]);
    });

    /**
     * The two lists agree, row for row. They were counted separately until
     * 2026-11-01, when BR-033 found `permissions.md` six rows short of this map:
     * its own prose matched its own table, so nothing could notice. This compares
     * the page's tables with the map, which is what would have.
     */
    it('is the set permissions.md lists in its composite tables', () => {
        const start = permissionsDoc.indexOf('## Composite guards');
        const end = permissionsDoc.indexOf('\n## ', start + 1);
        const documented = [
            ...permissionsDoc
                .slice(start, end === -1 ? permissionsDoc.length : end)
                .matchAll(/^\| `((?:GET|POST|PUT|PATCH|DELETE) \/[^`]+)` \|/gm),
        ]
            .map((match) => match[1])
            .sort();

        expect(documented).toEqual(composite);
    });
});

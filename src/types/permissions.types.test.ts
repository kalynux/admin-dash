/**
 * The transcription guard.
 *
 * `permissions.types.ts` copies 118 permission names out of
 * `api-doc/admin/api/permissions.md` by hand. A single typo there is invisible at
 * runtime — a permission that does not exist can never be held, so the screen it
 * gates simply never appears, for everybody, forever.
 *
 * So this suite does not test the code: it **diffs the code against the
 * contract**. `CLAUDE.md` records that `api-doc/admin/` is a verbatim copy of
 * `backend/admin/docs/`, re-copied when the backend changes, which makes the
 * markdown a moving target this file is pinned to. When the policy changes, this
 * fails first and names exactly what moved.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import {
    PERMISSION_FAMILIES,
    PERMISSION_NAMES,
    UNROUTED_PERMISSION_NAMES,
} from '@/types/permissions.types';

const DOC_PATH = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../api-doc/admin/api/permissions.md',
);

const doc = readFileSync(DOC_PATH, 'utf8');

/**
 * A matrix row: `| \`agents.read\` | read | ● | ● | ● | — | View … |`, with an
 * optional ` †` after the name marking "no endpoint built yet".
 *
 * Anchored to the start of a table row and requiring at least one dot, so the
 * endpoint tables (`| \`GET /users/:userId/activity\` |`) and the flag table
 * (`| \`financial\` |`) cannot match.
 */
const ROW = /^\| `([a-z_]+(?:\.[a-z_-]+)+)`( †)? \|/gm;

/**
 * The same row, with its three tier columns — `| kind | ● | ● | · |`.
 *
 * Used to re-derive the per-tier totals from the matrix so the prose can be
 * checked against them rather than transcribed a second time. Groups 3–5 are the
 * tiers; group 2 is the optional ` †`.
 */
const TIER_ROW = /^\| `[a-z_]+(?:\.[a-z_-]+)+`( †)? \| *[a-z]+ *\| *([●·]) *\| *([●·]) *\| *([●·]) *\|/gm;

const FAMILY_HEADING = /^### `([a-z_]+)`/gm;

function documentedNames(): string[] {
    return [...doc.matchAll(ROW)].map((match) => match[1]);
}

function documentedUnrouted(): string[] {
    return [...doc.matchAll(ROW)].filter((match) => match[2]).map((match) => match[1]);
}

/** Both directions, reported as two readable lists rather than one boolean. */
function expectSameSet(actual: readonly string[], expected: readonly string[]) {
    const actualSet = new Set(actual);
    const expectedSet = new Set(expected);

    expect(
        [...expectedSet].filter((name) => !actualSet.has(name)),
        'documented but missing from permissions.types.ts',
    ).toEqual([]);
    expect(
        [...actualSet].filter((name) => !expectedSet.has(name)),
        'declared in permissions.types.ts but not in permissions.md',
    ).toEqual([]);
}

describe('the permission catalogue matches api-doc/admin/api/permissions.md', () => {
    it('finds the matrix at all', () => {
        // If the doc is restructured the regexes go quiet rather than wrong, and
        // every assertion below would pass against nothing. Fail loudly instead.
        expect(documentedNames().length).toBeGreaterThan(100);
        expect([...doc.matchAll(FAMILY_HEADING)].length).toBeGreaterThan(15);
    });

    it('declares every documented permission, and no others', () => {
        expectSameSet(PERMISSION_NAMES, documentedNames());
    });

    it('declares exactly the permissions the matrix marks †', () => {
        expectSameSet(UNROUTED_PERMISSION_NAMES, documentedUnrouted());
    });

    it('declares every documented family, and no others', () => {
        expectSameSet(
            PERMISSION_FAMILIES,
            [...doc.matchAll(FAMILY_HEADING)].map((match) => match[1]),
        );
    });

    it('holds the counts the document states, in the matrix and now in the prose', () => {
        // Counted off the matrix. The prose agreed again from BR-013 (2026-08-25),
        // when the tier table and the † note were re-counted for
        // `files.content.read`; the assertion below pins that they still do, so
        // the two cannot drift apart again silently.
        //
        // ⚠ **Moved 118 → 121 on 2026-09-14 (ADR-023)**, and the figure was taken
        // by *executing* `npm run authz:matrix` against `backend/admin` — 121 /
        // 101 / 31 — rather than by reading the banner that announced it. That
        // mattered: `permissions.md` shipped with a header saying 121 and a tier
        // table still saying 118, so believing either half of its own prose would
        // have been a coin toss. The three new names are all tier 1, which is why
        // only the first total moved.
        //
        // ⚠ **Moved 121 → 124 on 2026-09-22**, again taken by executing
        // `authz:matrix` — 124 / 104 / 38. Three names (`cod.triage`,
        // `money.payouts.triage`, `users.bot_memory.reset`) held by every tier,
        // plus four tier-3 reads the page had shown as withheld and the code had
        // always granted — which is why Support moved by seven for three names.
        //
        // ⚠ **Moved 124 → 125 on 2026-09-27**, by executing `authz:matrix` —
        // 125 / 105 / 39: `money.statements.send`, held by every tier. It was
        // taken from source before `permissions.md` published it, and the two
        // doc-diffing assertions above were red until the page was corrected
        // upstream and re-copied, the same day.
        //
        // ⚠ **Moved 125 → 127 on 2026-09-30**, by executing `authz:matrix` —
        // 127 / 105 / 39: `developer_tools.payments.read` / `.set`, the
        // payment-routing switch. Tier 1 only, so only the first total moved.
        //
        // ⚠ **Moved 127 → 128 on 2026-10-02** — 128 / 106 / 40 by `authz:matrix`:
        // `agencies.cod_limit.set` (tiers 1–2), and `shipments.reassign` granted
        // to Support. `permissions.md` first shipped saying Support was
        // "39 of 128" while its own matrix marked the grant; the prose
        // assertion below went red, the page was corrected upstream on
        // 2026-10-03 and re-copied — the same hand-off as 2026-09-27.
        //
        // ⚠ **Moved 128 → 129 on 2026-10-04** — 129 / 107 / 40 by `authz:matrix`:
        // `users.close` (role closure, `destructive`, tiers 1–2). Taken from
        // source before `permissions.md` published it, so the doc-diffing
        // assertions in this file are red until the page is corrected upstream.
        //
        // ⚠ **Moved 129 → 131 on 2026-10-04** — 131 / 109 / 41 by `authz:matrix`:
        // the `catalog` family (the 22nd), `catalog.categories.read` (every tier)
        // and `catalog.categories.manage` (`destructive`, tiers 1–2). The page
        // re-copied that day lists both, but its prose still says 128 and it
        // has no `users.close` row — so the prose assertion stays red.
        //
        // ⚠ **Moved 131 → 132 on 2026-10-04** — 132 / 110 / 42 by `authz:matrix`:
        // `money.splits.read` (every tier, unflagged). The page re-copied that
        // day carries the row and says 132 / 110 / 42 in its banner — and
        // STILL has no `users.close` row, so the same two assertions stay red.
        //
        // ⚠ **Moved 132 → 136 on 2026-10-05** — 136 / 114 / 45 by `authz:matrix`:
        // the `reviews` family (the 23rd) — `reviews.read`, `reviews.moderate`
        // and `reviews.delete` (`destructive`), all three held by every tier —
        // and `money.earnings.pause` (`financial`, tiers 1–2) from the
        // earnings-pauses round built beside it the same day. The page
        // re-copied that day carries all four rows and says 136 / 114 / 45.
        //
        // ⚠ **Moved 136 → 140 on 2026-10-05, later the same day** — 140 / 118 / 47
        // by `authz:matrix`: the refund queue's `orders.refund.read`,
        // `orders.refund.request` (both every tier), `orders.refund.settle_external`
        // and `money.earnings.clawback.write_off` (tiers 1–2).
        //
        // ⚠ **Moved 140 → 142 on 2026-10-11** — 142 / 120 / 47 by `authz:matrix`:
        // the COD restriction's `agencies.cod.restrict` (`financial`) and
        // `users.cod.restrict`, both tiers 1–2, so Support's total did not move.
        //
        // ⚠ **Moved 142 → 143 on 2026-10-15** (BR-030): `money.earnings.platform.read`,
        // `financial`, tier 1 only — so 143 / 120 / 47 and only the top rung moved.
        //
        // ⚠ **Moved 143 → 144 on 2026-10-25** — 144 / 121 / 47 by `authz:matrix`:
        // `agencies.claims.charge` (`financial`, tiers 1–2), the damage claim.
        // Taken from source: `permissions.md` says 144 but has no matrix row for
        // it, so the two doc-diffing assertions above are red until BR-032 lands.
        //
        // ⚠ **Moved 144 → 149 on 2026-10-27** — 149 / 126 / 49 per the re-copied
        // page: the `bookings` family (the 24th). `read` and `remind` every tier;
        // `access.read`, `intervene` and `settle` (`financial`) tiers 1–2. The
        // page carries all five rows — and still no `agencies.claims.charge` row,
        // so BR-032's two red assertions are unchanged.
        //
        // ⚠ **Moved 149 → 153 on 2026-11-02** — 153 / 129 / 51 by `authz:matrix`: the
        // `referrals` family (the 25th). `read` and `partners.decide` every tier,
        // `partners.balance` (`financial`) tiers 1–2, `settings.write` (`financial`)
        // tier 1.
        //
        // ⚠ **Moved 153 → 159 on 2026-11-07** — 159 / 135 / 56 by `authz:matrix`:
        // six `catalog.listings.*` names, no new family. Five every tier, the
        // refund (`financial`) tiers 1–2.
        //
        // ⚠ **Moved 159 → 160 on 2026-12-22** — 160 / 136 / 56 by `authz:matrix`:
        // `users.team.manage` (team accounts, `destructive`, tiers 1–2). No new family.
        expect(PERMISSION_NAMES.length).toBe(160);
        expect(UNROUTED_PERMISSION_NAMES.length).toBe(4);
        expect(PERMISSION_FAMILIES.length).toBe(25);
        expect(PERMISSION_NAMES.length - UNROUTED_PERMISSION_NAMES.length).toBe(156);
    });

    /**
     * The prose, checked against the matrix rather than assumed to follow it.
     *
     * This replaces the temporary assertion that pinned the *stale* counts and
     * went red when BR-013 landed — which is what it was for: a comment saying
     * "the doc disagrees" is invisible the day the doc is fixed, while a red
     * test is a hand-off. Now that they agree, the useful thing to pin is the
     * agreement.
     */
    it('states the same counts in prose that its matrix enumerates', () => {
        // Groups 2–4 are the three tier columns; group 1 is the optional ` †`.
        // Only the matrix rows carry tier cells, so the two tables that repeat a
        // permission name — the audited-reads note and the † list — cannot be
        // double-counted here.
        const held = (tier: 2 | 3 | 4) =>
            [...doc.matchAll(TIER_ROW)].filter((row) => row[tier] === '●').length;

        // Sanity: the matrix must actually have been found, or every `toContain`
        // below would be comparing against a zero somebody could not explain.
        expect(held(2)).toBe(PERMISSION_NAMES.length);

        expect(doc).toContain(`| **1** | Developer | ${held(2)} of ${PERMISSION_NAMES.length} |`);
        expect(doc).toContain(`| **2** | Admin | ${held(3)} of ${PERMISSION_NAMES.length} |`);
        expect(doc).toContain(`| **3** | Support | ${held(4)} of ${PERMISSION_NAMES.length} |`);
        expect(doc).toContain(
            `(**${UNROUTED_PERMISSION_NAMES.length}** of ${PERMISSION_NAMES.length} permissions`,
        );
    });
});

describe('the catalogue is internally consistent', () => {
    it('has no duplicate names', () => {
        expect(new Set(PERMISSION_NAMES).size).toBe(PERMISSION_NAMES.length);
        expect(new Set(UNROUTED_PERMISSION_NAMES).size).toBe(UNROUTED_PERMISSION_NAMES.length);
    });

    it('lists every unrouted permission in the full catalogue too', () => {
        const all = new Set<string>(PERMISSION_NAMES);
        for (const name of UNROUTED_PERMISSION_NAMES) {
            expect(all.has(name), `${name} is marked unrouted but is not in PERMISSION_NAMES`).toBe(
                true,
            );
        }
    });

    it('gives every permission a declared family and a family.resource.action shape', () => {
        const families = new Set<string>(PERMISSION_FAMILIES);
        for (const name of PERMISSION_NAMES) {
            const segments = name.split('.');
            expect(segments.length, `${name} is not family.resource.action`).toBeGreaterThanOrEqual(
                2,
            );
            expect(families.has(segments[0]), `${name} has an undeclared family`).toBe(true);
        }
    });

    it('uses every declared family at least once', () => {
        const used = new Set(PERMISSION_NAMES.map((name) => name.split('.')[0]));
        for (const family of PERMISSION_FAMILIES) {
            expect(used.has(family), `${family} is declared but has no permissions`).toBe(true);
        }
    });
});

/**
 * The composite-guard section, derived rather than quoted.
 *
 * `permissions.md` § "Composite guards" carries an explicit instruction:
 *
 * > ⚠ **This count has been stale three separate times, so derive it rather
 * > than quoting it.**
 *
 * It read *"Thirteen"* until BR-012 added `GET /contracts/:contractId`;
 * *"fourteen `all`-mode plus the `any`-mode one"* until BR-018 added
 * `GET /vendors/:vendorId/agencies`; and *"fifteen … sixteen in all"* until the
 * 2026-09-08 re-count found `GET /agents/:agentId/cod-allocation` and
 * `GET /agents/:agentId/assignability` had never been listed and the
 * `/automation` pair had landed; and *"three `any`-mode … twenty in all"* until
 * 2026-09-22, when `POST /money/payouts/:payoutId/reject` (which accepts
 * `money.payouts.reject` **or** `money.payouts.triage`) was listed as the fourth.
 * The `any`-mode subheading carries the count in words, so it is found by shape
 * below rather than by its text — the old literal heading was itself a quote.
 *
 * ⚠ **`src/` quoted it too, and got it wrong in five separate files** — four
 * saying "thirteen" and one "Fourteen", none of them asserted by anything. The
 * prose is checked here so the next move fails a suite instead of ageing.
 */
describe('the composite-guard tables match the prose that counts them', () => {
    /** `| \`GET /path\` | \`a.b\` + \`c.d\` |` — the endpoint cell only. */
    const ENDPOINT_ROW = /^\| `((?:GET|POST|PUT|PATCH|DELETE) [^`]+)` \|/gm;

    const section = (from: string, to: string) => {
        const start = doc.indexOf(from);
        const end = to ? doc.indexOf(to, start) : doc.length;
        expect(start, `"${from}" is no longer in permissions.md`).toBeGreaterThan(-1);
        return doc.slice(start, end === -1 ? doc.length : end);
    };

    // `all` mode runs from the section heading to the `any`-mode subheading;
    // `any` mode from there to the next `---` rule. Since 2026-09-22 that
    // section holds two tables — three graded reads and one ungraded write —
    // and both count.
    const ANY_MODE_HEADING = doc.match(/### The \w+ `any`-mode guards/)?.[0] ?? '### (any-mode heading not found)';

    const allMode = [
        ...section('## Composite guards', ANY_MODE_HEADING).matchAll(ENDPOINT_ROW),
    ].map((m) => m[1]);

    const anyMode = [
        ...section(ANY_MODE_HEADING, '\n---').matchAll(ENDPOINT_ROW),
    ].map((m) => m[1]);

    it('finds both tables', () => {
        // Anti-vacuity, as elsewhere in this file: an empty parse would make
        // every count assertion below trivially satisfiable.
        expect(allMode.length).toBeGreaterThan(10);
        expect(anyMode.length).toBeGreaterThan(1);
    });

    it('states in prose the number of rows each table holds', () => {
        const WORDS: Record<number, string> = {
            // The numbers this section has stated. 19 + 8 = 27 since 2026-11-01
            // (BR-033 § 1), when the page was found six rows short of the service.
            8: 'Eight',
            19: 'Nineteen',
            27: 'twenty-seven',
        };

        expect(doc, 'the `all`-mode count').toContain(
            `**${WORDS[allMode.length]}** endpoints require **more than one** permission`,
        );
        expect(doc, 'the `any`-mode count').toContain(
            `${WORDS[anyMode.length]} endpoints accept **any** of several permissions`,
        );
        expect(ANY_MODE_HEADING, 'the `any`-mode subheading').toBe(
            `### The ${WORDS[anyMode.length].toLowerCase()} \`any\`-mode guards`,
        );
        expect(doc, 'the combined count').toContain(
            `**${WORDS[allMode.length + anyMode.length]}** composite guards in all`,
        );
    });

    it('names only permissions we declare', () => {
        // A composite guard naming a permission this dashboard has never heard
        // of is the same class of drift as a new name in the matrix, but it
        // reaches us through a different table and would otherwise be silent.
        const declared = new Set<string>(PERMISSION_NAMES);
        const cells = section('## Composite guards', '\n## ');
        const named = new Set(
            [...cells.matchAll(/`([a-z_]+(?:\.[a-z_-]+)+)`/g)].map((match) => match[1]),
        );

        // ⚠ One name the page mentions in order to say it does NOT exist: *"No
        // `money.transactions.read` exists, deliberately"* (2026-11-01). Excused by
        // name, and only while it stays undeclared — the day it becomes a real
        // permission this goes red and the excuse has to go.
        const SAID_NOT_TO_EXIST = 'money.transactions.read';
        expect(doc).toMatch(/No `money\.transactions\.read`\s+exists/);
        expect(declared.has(SAID_NOT_TO_EXIST)).toBe(false);
        named.delete(SAID_NOT_TO_EXIST);

        expect(
            [...named].filter((name) => !declared.has(name)).sort(),
            'permissions named in a composite guard that permissions.types.ts does not declare',
        ).toEqual([]);
    });
});

/**
 * `/agencies` — the delivery network: who carries shipments, and whether they may.
 *
 * Sources: `api-doc/admin/api/agencies.md`, `api-doc/docs/ADR-009-DELIVERY-NETWORK.md`,
 * and — where those disagree with the running service —
 * `backend/admin/src/modules/agencies/` plus
 * `backend/jovi-mall/src/modules/delivery/delivery-agency.model.ts`.
 * **Two shapes below are read from the code because the published contract is
 * wrong about them**; each is marked with the file that settles it.
 *
 * Three properties of this surface shape the types:
 *
 * 1. **An agency is never hard-deleted.** It is referenced by historical orders
 *    and shipments, so there is no `DELETE` and no create either — onboarding is a
 *    four-step flow that provisions a Magazin along the way, and a row inserted
 *    from here would report a business with no name. Deactivation is the model.
 * 2. **Deactivating cascades.** Every vendor product defaulting to the agency is
 *    suspended and their in-flight order items go on hold. The counts come back in
 *    `meta`, not `data` — see `CascadeCounts`.
 * 3. **`status` and `verified` are independent and can legitimately disagree.**
 *    Nothing enforces `legit_verified` today (`requireLegitBusiness` has no call
 *    sites), so an `active` unverified agency is a real, findable state — which is
 *    exactly why `?verified=` exists as its own filter beside `?status=`.
 *
 * ── What this surface deliberately does not offer ─────────────────────────────
 * Editing policies (an edit bumps `policyVersion`, which pauses every connected
 * vendor for re-approval — an administrator changing a price on the agency's
 * behalf would silently re-open every relationship it has), un-verifying, and
 * creating. Do not build affordances for them expecting an endpoint to appear.
 */

import { resolvePartyName, type ResolvedPartyName } from '@/lib/party';
import type { ActorStamp } from '@/types/actor.types';
import type { CodRestriction } from '@/types/cod-restriction.types';
import type { TeamBlock } from '@/types/team.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

/**
 * May the agency operate?
 *
 * A **pinned** three-value enum, unlike the contract vocabulary next door.
 * `deactivate` moves anything → `inactive` and `reactivate` brings it back. A
 * filter that could name a fourth value would be a filter for a state no verb
 * here produces.
 *
 * ⚠ **`verify` NO LONGER moves `pending_verification → active`** — it did until
 * jovi-mall's 2026-09-15 activation change, and that fusion is the single thing
 * most likely to be re-derived here by anybody reading an older page. An account
 * now promotes **itself** the moment it has a verified phone number and a name;
 * approval writes only `kyc_details`. Two consequences worth holding:
 *
 *   - **`status: 'active'` is no evidence that anybody vetted the agency.** Read
 *     `AgencyKyc.status` for that, never this. Only `verified` means verified —
 *     *never* derive it as `status === 'active'` or as `verdict !== 'rejected'`,
 *     because "never reviewed" is most of the platform.
 *   - **An agency awaiting review is routinely already `active`**, so a review
 *     queue filtered on this enum finds the wrong rows. Filter on
 *     `submittedAt !== null`, as the verification module already does.
 *
 * ⚠ Wi-admin's `agencies.md` still describes the old fusion (it was verified
 * against source on 2026-09-08, a week before the change) — see BR-026.
 *
 * Verified: `agency.validator.ts` `AGENCY_STATUSES`, and the model's own enum.
 */
export type AgencyStatus = 'active' | 'pending_verification' | 'inactive' | (string & {});

export const AGENCY_STATUSES = ['active', 'pending_verification', 'inactive'] as const;

/**
 * The **verification verdict**, which is a different axis from `AgencyStatus`.
 *
 * ⚠ Three values because the boolean `verified` cannot tell *never reviewed*
 * from *reviewed and refused* — both are `false` — and neither can `status`,
 * since `pending_verification` is where an agency sits on both sides of a
 * rejection. The same reasoning, and the same vocabulary, as
 * `VendorKycStatus`.
 *
 * Left open like every other enum on this wire: adding a member upstream is an
 * additive, non-breaking change.
 */
export type AgencyKycStatus = 'pending' | 'verified' | 'rejected' | (string & {});

export const AGENCY_KYC_STATUSES = ['pending', 'verified', 'rejected'] as const;

// ─── The policies block ───────────────────────────────────────────────────────

/**
 * The agency's own commercial terms — pricing, returns, damage and COD.
 *
 * **camelCase and field-by-field since the dashboard-request round.** It
 * previously shipped jovi-mall's raw sub-document — four nested blocks of
 * `snake_case` — because `agency.controller.ts` assigned `agency.policies`
 * whole. It is now named-field mapped, and `agencies.md` documents every field.
 * These types were pinned to the storage casing on purpose and were **meant** to
 * break when the mapper landed; this is that break, taken.
 *
 * ⚠ **Read-only here, and deliberately so.** Every edit bumps `policyVersion`,
 * which pauses every connected vendor's relationship for re-approval — an
 * administrator changing a price on the agency's behalf would silently re-open
 * every connection they have. `policyVersionPausedConnections` on the detail is
 * how many are sitting in that state right now.
 *
 * The projection stays wide — these are terms already visible to every connected
 * vendor, so there is no field that could be added which this surface should not
 * see — and the **mapper** is the lock: a field added upstream reaches the read
 * model and stops there rather than appearing on the wire uninvited.
 */
export interface AgencyStorageBasedPricing {
    /**
     * ⚠ **`false` means the agency does not offer warehousing at all** —
     * different from offering it at zero. Say so rather than printing a rate
     * nobody agreed to.
     */
    enabled: boolean;
    monthlyStorageFeePerSku: number;
    pickPackFeePerOrder: number;
    localDeliveryFee: number;
    outOfRegionDeliveryFee: number;
}

export interface AgencyPickupBasedPricing {
    /** As above: `false` is "not offered", not "offered free". */
    enabled: boolean;
    baseRateFirstKg: number;
    /** **Charged since ADR-A11** (2026-10-04) — the fee grows with weight. */
    additionalPerKg: number;
    /** **Charged since ADR-A11** — a drop-off outside the pickup's region. */
    outOfRegionSurcharge: number;
}

export interface AgencyCodHandlingFee {
    /** `percentage` or `fixed` — **it decides how `value` reads**. */
    type: 'percentage' | 'fixed' | (string & {});
    value: number;
}

export interface AgencyAdditionalFees {
    codHandlingFee: AgencyCodHandlingFee;
    failedDeliveryFee: number;
    rtoFee: number;
    peakSeasonSurcharge?: number | null;
}

export interface AgencyPoliciesPricing {
    storageBased: AgencyStorageBasedPricing;
    pickupBased: AgencyPickupBasedPricing;
    additionalFees: AgencyAdditionalFees;
    /**
     * Ceiling on **one shipment's posted delivery fee** (jovi-mall ADR-A11).
     * ⚠ **`null` means no ceiling**, not zero. It caps the formula's price only —
     * a fee proposal may exceed it, approved by whoever pays.
     */
    maxFeePerShipment: number | null;
    /**
     * Whether a customer may pay the delivery fee **in cash to the rider** on an
     * otherwise online-paid order (ADR-A11 D-7). `false` when never set.
     */
    acceptsCashDeliveryFee: boolean;
    notes?: string | null;
}

export interface AgencyPoliciesReturns {
    payer: 'vendor' | 'agency' | 'customer' | (string & {});
    handlingFee: number;
    returnWindowDays: number;
    notes?: string | null;
}

export interface AgencyPoliciesDamage {
    claimDeadlineDays: number;
    maxRefundPerItem: number;
    /** **Administrator-controlled upstream**, not the agency's to set. */
    inspector?: 'agency' | 'vendor' | 'admin' | (string & {});
    /** **Administrator-controlled upstream.** Defaults to 1000. */
    investigationFee?: number;
    notes?: string | null;
}

export interface AgencyPoliciesCod {
    enabled: boolean;
    /** ⚠ **`null` means no ceiling**, not zero — zero would block every COD order. */
    maxOrderAmount: number | null;
}

/**
 * ⚠ **Each inner block is independently `null`** when the agency has stored
 * none, and `policies` itself is `null` when it has stored nothing at all.
 */
export interface AgencyPolicies {
    pricing: AgencyPoliciesPricing | null;
    returns: AgencyPoliciesReturns | null;
    damage: AgencyPoliciesDamage | null;
    cod: AgencyPoliciesCod | null;
    /**
     * Up to two URLs to off-platform term sheets, for terms the blocks above do
     * not cover.
     *
     * **Rendered as links and never fetched.** This dashboard resolves no file
     * URLs anywhere (ADR-008 D-6) and these point outside the platform
     * entirely — wi-admin never fetches or previews them either.
     */
    documents?: string[];
}

// ─── The records ──────────────────────────────────────────────────────────────

/** A row on `GET /agencies`. */
export interface Agency {
    id: string;
    userId: string;
    /**
     * From the Magazin. `null`, never `""` — absent data is absent (ADR-005 D-16).
     *
     * **Not sortable.** It lives on a joined collection, so no index can serve an
     * order on it; the directory sorts a rendered page by name client-side instead.
     */
    businessName: string | null;
    /** An opaque id. This service resolves no file URLs (ADR-008 D-6). */
    logoFileId: string | null;
    /** The agency's contact person, not the business. */
    contactName: string | null;
    /** ISO-3166 alpha-2. */
    country: string | null;
    status: AgencyStatus;
    /** `onboarding_step === 0` is the COMPLETE sentinel, computed once server-side. */
    onboardingComplete: boolean;
    /**
     * The canonical business-verification flag (`kyc_details.legit_verified`).
     *
     * Independent of `status` — see this file's header.
     */
    verified: boolean;
    /**
     * The deprecated top-level mirror of `verified`.
     *
     * **Both are returned deliberately.** They are written together by the one
     * writer there is, so a disagreement means a hand-edited document — showing
     * both makes that visible instead of picking a winner and hiding the fact.
     * The UI calls a mismatch out rather than rendering either silently.
     */
    verifiedLegacyMirror: boolean;
    /** Whether the agency opted into auto-assignment. Defaults off; opt-in. */
    autoAssignEnabled: boolean;
    createdAt: string;
    updatedAt: string;
}

/** The business-verification record. */
export interface AgencyKyc {
    registrationNumber: string | null;
    transportLicenseId: string | null;
    /**
     * The verdict — **on the wire since Phase 6 Step 4, and absent from this type
     * until 2026-09-14.**
     *
     * 🔴 `agencies.md`'s worked JSON shows four `kyc` members and this is not one
     * of them, so it was transcribed from the contract and the contract is
     * behind the service. Read instead from `toAgencyDetailDto` in
     * `backend/admin/src/modules/agencies/controllers/agency.controller.ts`,
     * which emits `status: kyc.status ?? 'pending'` — the fallback covering rows
     * written before the field existed, and reading as the truth about them:
     * nobody has reached a verdict.
     *
     * ⚠ **Not derivable from the agency's `status`**, and the DTO says so:
     * `pending_verification` is where an agency sits **both before a review and
     * after a refused one**. Deriving the verdict from it — which this dashboard
     * did — makes a re-applying agency indistinguishable from an unreviewed one,
     * which is the single commonest row in the review queue. See
     * [BR-024](../../api-doc/admin/dashboard/backend-requests/BR-024-party-verification-evidence.md) § the documentation half.
     */
    status: AgencyKycStatus;
    /**
     * Set on `rejected`, cleared on `verified` — **and shown to the agency**, who
     * has to know what to fix. Omitted from `agencies.md` alongside `status`.
     */
    rejectionReason: string | null;
    verifiedAt: string | null;
    /**
     * ⚠ **Present only while verified.** An unverified agency carrying a stale
     * approver would read as approved on any screen that renders the block without
     * checking the flag first.
     *
     * ⚠ `source` is `'platform' | 'admin'` — **never `"wi-admin"`**, which is what
     * `agencies.md:188` shows. Same `ActorSource` the `/users` and `/vendors`
     * surfaces already model, written by the same `actorStampFields()` helper, so
     * this imports `ActorStamp` rather than declaring a third copy. An `admin` id
     * resolves only in the wi-admin database and must not be linked as a platform
     * user; `name` is a write-time snapshot and the only readable record of who acted.
     */
    verifiedBy: ActorStamp | null;
}

/** `GET /agencies/:agencyId` — every list field, plus these. */
export interface AgencyDetail extends Agency {
    email: string | null;
    emailVerified: boolean;
    phone: string | null;
    phoneVerified: boolean;
    /** From the Magazin. Region names, not a geometry. */
    coverageAreas: string[];
    kyc: AgencyKyc;
    /** `null` when unset. Read-only here — see this file's header. */
    policies: AgencyPolicies | null;
    /** Bumping it pauses every vendor connection for re-approval. */
    policyVersion: number;
    /**
     * How many vendor connections are sitting in `paused_reapproval` **right
     * now**.
     *
     * New in the dashboard-request round: `policyVersion` is the field with the
     * largest blast radius on this screen and there was previously no way to see
     * the consequence. The vendor side has carried
     * `counts.agencyConnections.pausedReapproval` all along — the two count the
     * same collection from opposite ends.
     */
    policyVersionPausedConnections: number;
    timezone: string | null;
    preferredLanguage: string | null;
    /**
     * An administrator's cash-on-delivery restriction (2026-10-10): `null` when
     * the agency is not restricted, which is also how every agency written
     * before the field existed reads. **Detail only** — a list row never
     * carries it. Optional because a wi-admin older than that date omits the
     * key, and "unknown" must not render as "not restricted".
     *
     * ⚠ Independent of `policies.cod.enabled`: that is the agency's own switch,
     * and a restriction leaves it exactly as the agency set it.
     */
    codRestriction?: CodRestriction | null;
    /**
     * The agency's STAFF — dispatchers, warehouse clerks… not its riders, who are agents on
     * contract (team accounts, 2026-11-30 upstream). Same shape as the vendor's. ⚠ The agency
     * detail carries NO owner account, so the O-26 "owner suspended" line needs
     * `GET /users/:userId` on `userId` (see `AgencyDetail`). Optional, as on the vendor.
     */
    team?: TeamBlock;
}

/**
 * What a delegated agency write answers with.
 *
 * jovi-mall's own DTO, forwarded — narrower than `AgencyDetail` and in its own
 * shape. Modelled separately rather than pretending the two are one type, which
 * is how a screen renders `undefined`. Every write on this surface **refetches**
 * rather than merging this into the detail, following the Phase 6 rule.
 */
export interface PlatformAgency {
    id: string;
    status?: AgencyStatus;
    [key: string]: unknown;
}

/**
 * What a cascade moved.
 *
 * ⚠ **These arrive in `meta`, not `data`** — they describe what the write *did*,
 * not what the agency now *is* — so the two cascade writes go through `api.mutate`
 * rather than `api.post`, which discards `meta`.
 *
 * ⚠ **A missing count reads as `0`.** `agency.gateway.ts:216-226` normalises
 * jovi-mall's two differently-named pairs (`suspendedProductCount` /
 * `restoredProductCount`, `heldOrderItemCount` / `unheldOrderItemCount`) and
 * coerces anything non-numeric to zero, so "the count was absent" and "nothing
 * moved" are indistinguishable on the wire. Do not present `0` as a positive
 * assertion that nothing happened.
 */
export interface CascadeCounts {
    products: number;
    orderItems: number;
}

/** A cascade write's full answer: the agency, and what it did to everything else. */
export interface AgencyCascadeResult {
    agency: PlatformAgency;
    counts: CascadeCounts;
    /** wi-admin's own sentence, worth surfacing verbatim — it names both numbers. */
    message?: string;
}

// ─── Queries ──────────────────────────────────────────────────────────────────

/** `GET /agencies`. */
export interface AgencyListQuery {
    /**
     * Matches the business name (on the Magazin), the contact name, the email,
     * the phone, or — when the term is a 24-hex string — the agency id **or its
     * user id** (the user id since 2026-10-12, BR-028). An id matches only whole.
     *
     * Trimmed, 1–120 chars. An **empty `?search=` is rejected**, so send no
     * parameter instead.
     */
    search?: string;
    status?: AgencyStatus;
    /** The business-verification flag. Independent of `status`. */
    verified?: boolean;
    autoAssign?: boolean;
    /** ISO-3166 alpha-2, upper-cased. Exactly two letters. */
    country?: string;
    /** ISO-8601 instants with an explicit zone. Date-only values are refused. */
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
    /** One key at a time from `AGENCY_SORT_KEYS`, `-` for descending. */
    sort?: string;
}

/** `GET /agencies/:agencyId/activity` — the administrators' audit feed. */
export interface AgencyActivityQuery {
    /** An `agencies.*` action name. See `AGENCY_AUDIT_ACTIONS`. */
    action?: string;
    /** `attempted` | `succeeded` | `failed` | `denied` | `queued`. */
    status?: string;
    /** ISO-8601 instants. Max 366 days — **not** `GET /audit`'s tighter 92. */
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
    /** `occurredAt` or `-occurredAt`. Nothing else is offered. */
    sort?: string;
}

// ─── Write bodies ─────────────────────────────────────────────────────────────

/**
 * `POST /agencies/:agencyId/verify` takes **no body**, and the schema is strict —
 * sending any field is a `400`.
 *
 * Deliberate: the act is an approval, the actor is stamped on the agency and on
 * the audit row, and a free-text reason nobody is required to fill produces a
 * column of empty strings. Contrast `deactivate`, where the reason *is* the record.
 */
export type VerifyAgencyBody = Record<string, never>;

/**
 * `POST /agencies/:agencyId/reject` — the other half of the verification review.
 *
 * ⚠ **The reason is FORWARDED to jovi-mall and stored on the agency**, unlike
 * the deactivation reason below, which is audit-only. The distinction is who
 * reads it: a deactivation reason is for an administrator reviewing the decision
 * later, and a rejection reason is for the **agency**, who has to know what to
 * fix and cannot read this database. So the dialog must say the agency will see
 * it — the opposite of what `DeactivateAgencyBody` requires.
 *
 * ⚠ **Rejecting changes no status.** jovi-mall leaves the agency at
 * `pending_verification`; it is not deactivated and no cascade runs. And there
 * is deliberately **no un-reject** — the agency is still pending, so
 * `POST /verify` accepts them once they fix what the reason named.
 */
export interface RejectAgencyBody {
    /** Required. 3–500 characters. Shown to the agency. */
    reason: string;
}

/**
 * `POST /agencies/:agencyId/deactivate`.
 *
 * The reason requirement is **new in wi-admin** — jovi-mall's own endpoint takes
 * none. Vendors will ask why their listings went dark, and without it the only
 * answer available is "an administrator did it".
 *
 * ⚠ It is carried in the **audit row's payload and nowhere else**. No column is
 * added to the agency record, because no agency-facing screen shows a
 * deactivation reason — so the dialog must not imply the agency will be told.
 */
export interface DeactivateAgencyBody {
    /** Required. 3–500 characters. */
    reason: string;
}

/**
 * `POST /agencies/:agencyId/reactivate`.
 *
 * The asymmetry with `deactivate` is deliberate rather than an oversight: undoing
 * a restriction needs no justification; imposing one does.
 */
export interface ReactivateAgencyBody {
    /** Optional. 3–500 characters when given. */
    reason?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * What `GET /agencies` may be ordered by.
 *
 * **`businessName` is deliberately absent** — see `Agency['businessName']`.
 */
export const AGENCY_SORT_KEYS = ['createdAt', 'updatedAt', 'status'] as const;

export type AgencySortKey = (typeof AGENCY_SORT_KEYS)[number];

/** What `GET /agencies` orders by when the caller says nothing. */
export const AGENCY_SORT_DEFAULT = '-createdAt';

/**
 * How far back one query of the directory or the activity feed may reach.
 *
 * Note the activity feed does **not** inherit `GET /audit`'s tighter 92-day cap.
 */
export const AGENCY_MAX_RANGE_DAYS = 366;

/**
 * The eight audited `agencies.*` actions (`audit.catalog.ts`, counted
 * 2026-10-10).
 *
 * Derived on the backend from the audit catalog rather than typed out, so a
 * ninth `agencies.*` action widens its filter automatically; this list cannot,
 * and it had drifted — it held three while the service accepted six
 * (`agencies.reject` and the two `cod_limit` actions were never offered). If it
 * drifts the other way, the filter offers a value the feed cannot return,
 * which is visible immediately as an empty page.
 *
 * ⚠ `agencies.cod.unrestrict` is the **only lasting record** of a restriction —
 * lifting erases it from the agency — exactly as `agencies.cod_limit.release`
 * is of a pin.
 */
export const AGENCY_AUDIT_ACTIONS = [
    'agencies.verify',
    'agencies.reject',
    'agencies.deactivate',
    'agencies.reactivate',
    'agencies.cod_limit.set',
    'agencies.cod_limit.release',
    'agencies.cod.restrict',
    'agencies.cod.unrestrict',
    // A damage claim charged to the agency (2026-10-22) — filed against the agency.
    'agencies.claims.charge',
] as const;

export type AgencyAuditAction = (typeof AGENCY_AUDIT_ACTIONS)[number];

/**
 * Labels for the feed. Wider than the filter: `money.statements.send_agency`
 * (2026-09-27) lands here by `target` but is outside the `agencies.*` prefix the
 * feed's `?action=` enum accepts, so it is labelled and never offered.
 */
export const AGENCY_AUDIT_ACTION_LABELS: Record<AgencyAuditAction | (string & {}), string> = {
    'agencies.verify': 'Verified',
    'agencies.reject': 'Verification rejected',
    'agencies.deactivate': 'Deactivated',
    'agencies.reactivate': 'Reactivated',
    'agencies.cod_limit.set': 'COD limit pinned',
    'agencies.cod_limit.release': 'COD limit pin released',
    'agencies.cod.restrict': 'Cash on delivery restricted',
    'agencies.cod.unrestrict': 'Cash on delivery restriction lifted',
    'agencies.claims.charge': 'Charged a damage claim',
    'money.statements.send_agency': 'Sent account statement',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * What to call an agency on screen, **and which of the three it is**.
 *
 * The business name when there is one, the contact's name when there is not, and
 * the id as a last resort — a Magazin is provisioned during onboarding, so an
 * agency mid-flow legitimately has no business name yet and must still be
 * identifiable in a list.
 *
 * ⚠ This is the fallthrough that made
 * [BR-006](../../api-doc/admin/dashboard/backend-requests/BR-006-agency-name-on-contract-rows.md)
 * necessary: `contactName` is the agency's contact **person**, and a column
 * headed *"Agency"* rendering it has been showing a human where a company was
 * meant. The resolved form exists so that column can tell the difference —
 * `kind === 'contact'` means demote it to a sub-line labelled
 * `PARTY_NAME_SOURCE_LABELS.contactName` rather than pass it off as the
 * business. **This is the only one of the five helpers whose fallthrough names
 * a different entity**, which is why it is the only one with a resolved form.
 */
export function resolveAgencyDisplayName(
    agency: Pick<Agency, 'businessName' | 'contactName' | 'id'>,
): ResolvedPartyName {
    return resolvePartyName(
        [
            { source: 'businessName', value: agency.businessName },
            { source: 'contactName', value: agency.contactName },
        ],
        { source: 'id', value: agency.id },
    );
}

/**
 * The same answer as a bare string, for the many places that only want a label.
 *
 * ⚠ **Behaviour change**: this used `??`, so an empty or whitespace-only
 * `businessName` rendered a blank cell. It now falls through to `contactName`
 * and then to the id — see `lib/party.ts`.
 */
export function agencyDisplayName(agency: Pick<Agency, 'businessName' | 'contactName' | 'id'>): string {
    return resolveAgencyDisplayName(agency).value;
}

/**
 * Whether the canonical verification flag and its deprecated mirror disagree.
 *
 * They are written together, so `true` here means somebody edited the document by
 * hand. Surfaced rather than resolved — see `Agency['verifiedLegacyMirror']`.
 */
export function hasVerificationMismatch(agency: Pick<Agency, 'verified' | 'verifiedLegacyMirror'>): boolean {
    return agency.verified !== agency.verifiedLegacyMirror;
}

/**
 * Which of the three writes an agency in this state can accept.
 *
 * A label helper for deciding what to *offer*, never a gate — holding the
 * permission is necessary and never sufficient, and jovi-mall performs each of
 * these as a compare-and-set, so a `true` here means "show the button", not
 * "it will succeed".
 */
export function canVerifyAgency(agency: Pick<Agency, 'status' | 'verified'>): boolean {
    return agency.status === 'pending_verification' || !agency.verified;
}

export function canDeactivateAgency(agency: Pick<Agency, 'status'>): boolean {
    return agency.status !== 'inactive';
}

export function canReactivateAgency(agency: Pick<Agency, 'status'>): boolean {
    return agency.status === 'inactive';
}

// ─── COD limit (2026-10-02) ───────────────────────────────────────────────────

/**
 * Which rule produced the agency's COD limit. `default` is the platform's
 * 1 000 000; `override` is an administrator's pin. Open, per the standing enum
 * rule — an unknown value is shown raw.
 */
export type AgencyCodLimitSource = 'default' | 'override' | (string & {});

/** The platform's limit for an agency nobody has pinned. Display only — `defaultLimit` on the wire is what is true. */
export const AGENCY_COD_LIMIT_DEFAULT = 1_000_000;

/**
 * The cash an agency holds that has not reached the platform. **Computed by
 * jovi-mall** (`CodLimitsService.report`) and forwarded; wi-admin never
 * re-derives it, and neither does this client.
 */
export interface AgencyCodExposure {
    /** COD shipments the agency holds (`assigned` → `agent_delivered`) whose cash is not collected. */
    inFlight: number;
    inFlightCount: number;
    /** Collected cash not yet settled by a confirmed remittance or a direct-to-platform deposit. */
    collectedUnremitted: number;
    collectedCount: number;
    total: number;
}

/**
 * An administrator's pin. jovi-mall clears it entirely on release, so after that
 * the audit row (`agencies.cod_limit.release`) is the only record it existed.
 */
export interface AgencyCodLimitOverride {
    amount: number;
    reason: string;
    setAt: string;
    setByUserId: string | null;
    /** `admin` · `platform`. Open. */
    setBySource: string;
    setByName: string | null;
}

/**
 * `GET /agencies/:agencyId/cod-limit`, and the answer to both writes
 * (2026-10-02, ADR-A09). The most cash on delivery the agency may hold that has
 * not reached the platform.
 */
export interface AgencyCodLimit {
    agencyId: string;
    limit: number;
    source: AgencyCodLimitSource;
    /** The platform default, 1 000 000 — read from here, never assumed. */
    defaultLimit: number;
    exposure: AgencyCodExposure;
    /** `max(0, limit − exposure.total)`, server-side. Not recomputed here. */
    headroom: number;
    /**
     * `exposure.total > limit`. ⚠ **Can be true, and the screen must show it**:
     * after a vendor's forced dispatch, after a pin below current holdings, or
     * after two dispatches raced (the limit is check-then-act — G-1). While true,
     * the next vendor dispatch to this agency is refused until cash comes back.
     */
    overLimit: boolean;
    override: AgencyCodLimitOverride | null;
    /**
     * Whether an administrator has switched cash on delivery off for the agency,
     * and since when (2026-10-10) — passed through from jovi-mall's report. No
     * reason and no author here; those are on the detail's `codRestriction`.
     *
     * ⚠ **`headroom` does not account for it**: it is computed from amounts
     * only, so a restricted agency can show plenty of headroom and still
     * receive no COD shipment. A screen showing one must show the other beside
     * it. Optional — an older jovi-mall sends neither.
     */
    codRestricted?: boolean;
    codRestrictedAt?: string | null;
}

/**
 * `PUT /agencies/:agencyId/cod-limit` — **pin** the limit. **Strict.**
 *
 * wi-admin checks only "non-negative integer". jovi-mall owns the ceiling
 * (100 000 000) and refuses above it with `details: { requested, min, max }` —
 * which is why no maximum is hard-coded here. `0` stops the agency taking COD.
 */
export interface SetAgencyCodLimitBody {
    maxAmount: number;
    /** Required. Stored on the pin and in the audit payload; **not** sent to the agency. */
    reason: string;
}

/** `POST /agencies/:agencyId/cod-limit/release` — back to the default. **Strict.** */
export interface ReleaseAgencyCodLimitBody {
    reason: string;
}

/**
 * Where the limit came from, as words — **display only**, never a branch beyond
 * offering Release on a pin.
 */
export function agencyCodLimitSourceLabel(source: AgencyCodLimitSource): string {
    switch (source) {
        case 'default':
            return 'Platform default';
        case 'override':
            return 'Pinned';
        default:
            return source;
    }
}

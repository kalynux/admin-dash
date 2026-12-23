/**
 * Team accounts — a vendor's or an agency's STAFF, as an administrator sees them.
 *
 * Source: jovi-mall `FRONTEND-CHANGELOG-team-accounts.md` § wi-admin dashboard (items 1–6),
 * `api-doc/admin/api/vendors.md` § The `team` block, `agencies.md` (`team`), `users.md`
 * (`teamMemberships`, § Team members) — and, because the page names no TypeScript, wi-admin's
 * `src/modules/team/read-models/team.dto.ts` on branch `team-accounts` (`b9c4eb2`), which is
 * what builds the wire.
 *
 * ── Who is who ────────────────────────────────────────────────────────────────
 * The OWNER is the person behind the vendor / agency (`profiles` on their user detail). Staff
 * hold no `vendor` / `agency` role: each seat is a `team_members` row, listed under the
 * business's `team.members[]` and under the person's own `teamMemberships[]`. The owner holds
 * no seat and is never in `members[]`.
 *
 * ── ⚠ Both blocks are OPTIONAL on the type ────────────────────────────────────
 * A wi-admin older than the team-accounts branch sends neither key. "Not reported" must not
 * render as "no staff", so an absent `team` hides the tab's content behind a sentence saying
 * the service did not send it, and an absent `teamMemberships` hides the user panel.
 *
 * ── Every vocabulary is open ──────────────────────────────────────────────────
 * Status, suspended reason, invite channel and `suspension.bySource` are rendered through a
 * label map with the raw value as the fallback — adding an enum member is additive upstream.
 */

/** `invited` · `active` · `suspended` — `removed` rows are never listed, but the type is open. */
export type TeamMemberStatus = 'invited' | 'active' | 'suspended' | 'removed' | (string & {});

/** Who suspended a seat. An administrator may lift only `admin`. */
export type TeamSuspendedReason = 'owner' | 'plan_quota' | 'admin' | (string & {});

export interface TeamScopeSummary {
    /** All of the business's locations. */
    all: boolean;
    /** How many named locations, when not `all`. */
    locations: number;
    /** Vendors only: the "Online & services" location. Always `false` on an agency. */
    includeUnlocated: boolean;
}

/** One row of `team.members[]` (`TeamMemberDto`). */
export interface TeamMember {
    /** The `team_members` id — what `/team-members/:memberId/*` takes. */
    id: string;
    /** `null` on an invitation nobody has accepted yet. */
    userId: string | null;
    displayName: string | null;
    status: TeamMemberStatus;
    /** Invited rows only: `false` once the invitation has expired (it then holds no seat). */
    invitationLive: boolean | null;
    /** Preset English labels or custom role names, in the order the owner gave them. */
    roles: string[];
    scopeSummary: TeamScopeSummary;
    joinedAt: string | null;
    /**
     * ⚠ **The key is present only while `suspended`**, and may be `null` there (a row written
     * before the reason was recorded) — `null` is not `admin`, so it offers no Reinstate.
     */
    suspendedReason?: TeamSuspendedReason | null;
    /** Present only while `suspended`. `byName` is a write-time snapshot. */
    suspension?: { at: string | null; bySource: string | null; byName: string | null };
    /**
     * Invited rows only (else `null`): the channel, the invited **address** — email or E.164
     * phone, shown to support since owner decision O-23 ("my invite never arrived") — and
     * when it expires. The invitation token is never on the wire.
     */
    invite: { channel: string | null; address: string | null; expiresAt: string | null } | null;
}

/** The `team` block on `GET /vendors/:vendorId` and `GET /agencies/:agencyId` (`TeamBlockDto`). */
export interface TeamBlock {
    /** jovi-mall's seat rule: `active` + `suspended` members plus LIVE invitations. Owner not counted. */
    seatsUsed: number;
    /** Of which, live invitations. */
    pendingInvites: number;
    /**
     * The active plan's `max_team_members`: `0` = the plan allows no staff. ⚠ **`null` = no
     * active plan at all** — not "unlimited"; there is no unlimited. jovi-mall creates the free
     * tier on the owner's next action, and this read never does.
     */
    seatLimit: number | null;
    planCode: string | null;
    /** `true` when the roster was cut at 200 rows (plans stop at 50 today). */
    truncated: boolean;
    /** Members by `joinedAt`, oldest first, then pending invitations. */
    members: TeamMember[];
}

/** One entry of `teamMemberships[]` on `GET /users/:userId` (`TeamMembershipDto`). */
export interface TeamMembership {
    memberId: string;
    businessType: 'vendor' | 'agency' | (string & {});
    businessId: string;
    /** The Store / Magazin name; `null` when the business has none. */
    businessName: string | null;
    /** `active` · `suspended` — only those two are listed. */
    status: TeamMemberStatus;
    roles: string[];
    joinedAt: string | null;
    /** Present only while suspended, as on `TeamMember`. */
    suspendedReason?: TeamSuspendedReason | null;
}

/** What the three verbs need of a seat — shared by a roster row and a membership. */
export interface TeamSeatState {
    status: TeamMemberStatus;
    suspendedReason?: TeamSuspendedReason | null;
}

// ─── The three administrator verbs ────────────────────────────────────────────

export const TEAM_MEMBER_VERBS = ['suspend', 'reinstate', 'remove'] as const;
export type TeamMemberVerb = (typeof TEAM_MEMBER_VERBS)[number];

/** `{ reason }` on all three, strict: required, trimmed, 3–500. The business OWNER reads it. */
export const TEAM_MEMBER_REASON_MIN = 3;
export const TEAM_MEMBER_REASON_MAX = 500;

export interface TeamMemberReasonBody {
    reason: string;
}

/**
 * What a verb answers: jovi-mall's member as the owner's team screen shows it, passed through.
 * Read loosely — the screens re-read the business or the user after every write rather than
 * merging this, because it is a different shape from `TeamMember`.
 */
export interface PlatformTeamMember {
    id: string;
    status: TeamMemberStatus;
    displayName?: string | null;
    [key: string]: unknown;
}

/** Suspend — from `active` only. */
export function canSuspendTeamMember(seat: TeamSeatState): boolean {
    return seat.status === 'active';
}

/**
 * Reinstate — ⛔ **only an ADMINISTRATOR's suspension**. An owner's suspension is the owner's to
 * lift and a plan-quota one comes back when the plan allows it; both answer
 * `409 TEAM_MEMBER_STATUS_CONFLICT`. `null` (reason not recorded) offers nothing either.
 */
export function canReinstateTeamMember(seat: TeamSeatState): boolean {
    return seat.status === 'suspended' && seat.suspendedReason === 'admin';
}

/** Remove — from `active` or `suspended`; never an invitation (the owner revokes those). */
export function canRemoveTeamMember(seat: TeamSeatState): boolean {
    return seat.status === 'active' || seat.status === 'suspended';
}

/** Whether any verb applies — so a row with none renders no actions cell content. */
export function hasTeamMemberVerb(seat: TeamSeatState): boolean {
    return canSuspendTeamMember(seat) || canReinstateTeamMember(seat) || canRemoveTeamMember(seat);
}

// ─── Words ────────────────────────────────────────────────────────────────────

export const TEAM_MEMBER_STATUS_LABELS: Record<string, string> = {
    invited: 'Invited',
    active: 'Active',
    suspended: 'Suspended',
    removed: 'Removed',
};

export function teamMemberStatusLabel(status: string): string {
    return TEAM_MEMBER_STATUS_LABELS[status] ?? status;
}

export const TEAM_SUSPENDED_REASON_LABELS: Record<string, string> = {
    owner: 'by the owner',
    plan_quota: 'over the plan’s staff limit',
    admin: 'by an administrator',
};

/** "Suspended by the owner" etc. `null` (not recorded) and an unknown value say so. */
export function teamSuspendedReasonLabel(reason: string | null | undefined): string {
    if (!reason) return 'reason not recorded';
    return TEAM_SUSPENDED_REASON_LABELS[reason] ?? reason;
}

export const TEAM_INVITE_CHANNEL_LABELS: Record<string, string> = {
    email: 'Email',
    whatsapp: 'WhatsApp',
};

export function teamInviteChannelLabel(channel: string | null): string {
    if (!channel) return 'Channel not recorded';
    return TEAM_INVITE_CHANNEL_LABELS[channel] ?? channel;
}

/** "All locations" · "2 locations + Online & services" · "No location". */
export function teamScopeLabel(scope: TeamScopeSummary): string {
    if (scope.all) return 'All locations';
    const parts: string[] = [];
    if (scope.locations > 0) {
        parts.push(`${scope.locations} location${scope.locations === 1 ? '' : 's'}`);
    }
    if (scope.includeUnlocated) parts.push('Online & services');
    return parts.length > 0 ? parts.join(' + ') : 'No location';
}

export type TeamSeatsState = 'no_plan' | 'no_staff_allowed' | 'over_limit' | 'within_limit';

/**
 * How the seat count reads against the limit.
 *
 * ⚠ `over_limit` is a REAL state, not an error: after a downgrade `seatsUsed > seatLimit` until
 * the plan-quota step suspends the newest. `no_plan` (`null`) is not "unlimited".
 */
export function teamSeatsState(team: Pick<TeamBlock, 'seatsUsed' | 'seatLimit'>): TeamSeatsState {
    if (team.seatLimit === null) return 'no_plan';
    if (team.seatsUsed > team.seatLimit) return 'over_limit';
    if (team.seatLimit === 0) return 'no_staff_allowed';
    return 'within_limit';
}

/** The dashboard path of a membership's business — an unknown type links nowhere. */
export function teamBusinessPath(membership: Pick<TeamMembership, 'businessType' | 'businessId'>): string | null {
    if (membership.businessType === 'vendor') return `/dashboard/vendors/${membership.businessId}`;
    if (membership.businessType === 'agency') return `/dashboard/agencies/${membership.businessId}`;
    return null;
}

/**
 * The state a link hands a vendor / agency detail to open its Team tab. Router state rather
 * than a query string: those pages keep their tab out of the URL on purpose (see
 * `VendorDetail`), and a shared link should still land on the Overview.
 */
export const TEAM_TAB_STATE = { tab: 'team' } as const;

/** Reads `TEAM_TAB_STATE` (or any `{ tab }`) off `location.state`, defensively. */
export function initialTabFromState(state: unknown, allowed: readonly string[]): string | null {
    if (!state || typeof state !== 'object') return null;
    const tab = (state as { tab?: unknown }).tab;
    return typeof tab === 'string' && allowed.includes(tab) ? tab : null;
}

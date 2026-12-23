/**
 * `/team-members` — the administrator's three verbs on ONE staff member of a vendor or agency
 * (jovi-mall team accounts, `users.md` § Team members). Added upstream 2026-11-30, built here
 * 2026-12-22.
 *
 * | Route | Permission | Audited |
 * |---|---|---|
 * | `POST /team-members/:memberId/suspend` | `users.team.manage` | `users.team.suspend` |
 * | `POST /team-members/:memberId/reinstate` | `users.team.manage` | `users.team.reinstate` |
 * | `POST /team-members/:memberId/remove` | `users.team.manage` | `users.team.remove` |
 *
 * There are no reads here: the roster rides on `GET /vendors/:vendorId` and
 * `GET /agencies/:agencyId` (`team`), and a person's seats on `GET /users/:userId`
 * (`teamMemberships`).
 *
 * ── Delegated, fail-closed, strict ────────────────────────────────────────────
 * All three run jovi-mall's own owner verbs with an administrator as the actor. The audit row
 * commits BEFORE jovi-mall is called (a `500` means nothing changed). jovi-mall's refusals
 * arrive as `PLATFORM_OPERATION_REJECTED` with `details.platformCode` — branch on that:
 * `TEAM_MEMBER_STATUS_CONFLICT` (not in a status the verb starts from; on a reinstate,
 * usually an owner's or plan suspension) and `TEAM_SEAT_LIMIT_REACHED` (reinstate over the
 * plan's limit — `details.limit`, `details.used`). A missing member is wi-admin's own
 * `404 NOT_FOUND`, checked before the audit row. The body is `{ reason }` and nothing else.
 */

import { api, type RequestOptions } from '@/services/api';
import type {
    PlatformTeamMember,
    TeamMemberReasonBody,
    TeamMemberVerb,
} from '@/types/team.types';

/** 409 — the member is not in a status this verb starts from. */
export const PLATFORM_CODE_TEAM_MEMBER_STATUS_CONFLICT = 'TEAM_MEMBER_STATUS_CONFLICT';
/** 409 — reinstate while the business is over its plan's staff limit. */
export const PLATFORM_CODE_TEAM_SEAT_LIMIT_REACHED = 'TEAM_SEAT_LIMIT_REACHED';
/** 404 — jovi-mall has no such member (only when the row vanished after wi-admin's check). */
export const PLATFORM_CODE_TEAM_MEMBER_NOT_FOUND = 'TEAM_MEMBER_NOT_FOUND';

/**
 * One verb on one member. The reason is trimmed here and sent as the only key — a strict
 * schema refuses anything else.
 */
export function actOnTeamMember(
    memberId: string,
    verb: TeamMemberVerb,
    body: TeamMemberReasonBody,
    options?: RequestOptions,
): Promise<PlatformTeamMember> {
    return api.post<PlatformTeamMember>(
        `/team-members/${encodeURIComponent(memberId)}/${verb}`,
        { reason: body.reason.trim() },
        options,
    );
}

export function suspendTeamMember(memberId: string, body: TeamMemberReasonBody, options?: RequestOptions) {
    return actOnTeamMember(memberId, 'suspend', body, options);
}

export function reinstateTeamMember(memberId: string, body: TeamMemberReasonBody, options?: RequestOptions) {
    return actOnTeamMember(memberId, 'reinstate', body, options);
}

export function removeTeamMember(memberId: string, body: TeamMemberReasonBody, options?: RequestOptions) {
    return actOnTeamMember(memberId, 'remove', body, options);
}

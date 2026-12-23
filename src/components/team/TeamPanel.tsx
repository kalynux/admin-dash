import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

import { CopyableValue } from '@/components/common/CopyableValue';
import { TeamMemberActions } from '@/components/team/TeamMemberActions';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InfoHint } from '@/components/ui/info-hint';
import { formatCount, formatInstantInZone } from '@/lib/format';
import {
    teamInviteChannelLabel,
    teamMemberStatusLabel,
    teamScopeLabel,
    teamSeatsState,
    teamSuspendedReasonLabel,
    TEAM_TAB_STATE,
    type TeamBlock,
    type TeamMember,
} from '@/types/team.types';

export type TeamBusinessType = 'vendor' | 'agency';

/**
 * The `team` block of a vendor or agency detail (jovi-mall team accounts, items 1–2 and 7 of
 * the changelog's wi-admin section): seats against the plan's limit, and every non-removed
 * member with their roles, locations, suspension and — for an invitation — the invited
 * address (O-23, "my invite never arrived").
 *
 * ── Read on the record's own permission ───────────────────────────────────────
 * The block is part of the detail the page already loaded (`vendors.read` / `agencies.read`),
 * so Support sees the whole roster. The verbs need `users.team.manage` (`TeamMemberActions`).
 *
 * ── 🔴 O-26: an owner suspended ≠ a member suspended ──────────────────────────
 * While an administrator has the OWNER's account suspended, every staff session of the
 * business is refused — and the members below still read `active`, because nothing is written
 * to their rows (their seat is fine, their business is not). So when `ownerSuspended` is
 * `true` the title carries **"Owner suspended — staff locked out"** and a sentence explains
 * why `Active` does not mean "working". `null` means the owner's state is not known here
 * (an agency read by someone without `users.read`, or a failed read) and renders nothing,
 * never "not suspended".
 *
 * ── ⚠ `team` absent ≠ no staff ────────────────────────────────────────────────
 * An older wi-admin omits the block; that reads as *not reported*.
 */
export function TeamPanel({
    team,
    businessType,
    businessName,
    ownerSuspended,
    timeZone,
    onChanged,
}: {
    team: TeamBlock | undefined;
    businessType: TeamBusinessType;
    businessName: string;
    /** `true` / `false` from the owner's account; `null` when not known. */
    ownerSuspended: boolean | null;
    timeZone: string;
    /** Re-read the detail after a verb. */
    onChanged: () => void;
}) {
    const noun = businessType === 'vendor' ? 'shop' : 'agency';

    return (
        <Card>
            <CardHeader className="flex flex-row flex-wrap items-center gap-2 space-y-0">
                <CardTitle className="flex items-center gap-1">
                    Team
                    <InfoHint label="About the team">
                        People the owner invited to work in this {noun} under their own sign-in,
                        each with roles and, optionally, limited to some locations.
                        {businessType === 'agency'
                            ? ' Not the agency’s riders — those are agents on contract, on the Roster tab.'
                            : ''}{' '}
                        The owner holds no seat and is not listed. An administrator can suspend,
                        reinstate or remove one member; the reason is shown to the owner.
                    </InfoHint>
                </CardTitle>
                {team ? <SeatsBadge team={team} /> : null}
                {team && ownerSuspended === true ? (
                    <Badge variant="destructive" data-testid="team-owner-suspended">
                        <Lock />
                        Owner suspended — staff locked out
                    </Badge>
                ) : null}
            </CardHeader>

            <CardContent className="space-y-4 text-sm">
                {!team ? (
                    <p className="text-muted-foreground">
                        The service did not report this {noun}’s team. It is older than team
                        accounts, so whether anyone works here as staff is not known from this
                        screen.
                    </p>
                ) : (
                    <>
                        {ownerSuspended === true ? (
                            <p className="border-destructive/40 bg-destructive/5 rounded-lg border px-3 py-2">
                                The owner’s account is suspended, so every staff session of this{' '}
                                {noun} is refused
                                {businessType === 'agency' ? ' and staff are off the live map' : ''}.
                                Members below still read <em>Active</em>: their seat is fine, their{' '}
                                {noun} is not. Restoring the owner’s account brings everyone back.
                            </p>
                        ) : null}

                        <SeatsSummary team={team} />

                        {team.members.length === 0 ? (
                            <p className="text-muted-foreground">
                                Nobody works here as staff, and no invitation is waiting.
                            </p>
                        ) : (
                            <ul className="divide-y rounded-lg border">
                                {team.members.map((member) => (
                                    <MemberRow
                                        key={member.id}
                                        member={member}
                                        businessType={businessType}
                                        businessName={businessName}
                                        timeZone={timeZone}
                                        onChanged={onChanged}
                                    />
                                ))}
                            </ul>
                        )}

                        {team.truncated ? (
                            <p className="text-muted-foreground text-xs">
                                Only the first 200 rows are listed — the service cut the roster
                                there.
                            </p>
                        ) : null}
                    </>
                )}
            </CardContent>
        </Card>
    );
}

function SeatsBadge({ team }: { team: TeamBlock }) {
    const state = teamSeatsState(team);
    if (state === 'no_plan') {
        return <Badge variant="outline">{formatCount(team.seatsUsed)} seats used · no active plan</Badge>;
    }
    return (
        <Badge variant={state === 'over_limit' ? 'destructive' : 'outline'}>
            {formatCount(team.seatsUsed)} of {formatCount(team.seatLimit ?? 0)} seats used
        </Badge>
    );
}

function SeatsSummary({ team }: { team: TeamBlock }) {
    const state = teamSeatsState(team);
    return (
        <div className="text-muted-foreground space-y-1">
            <p>
                {team.planCode ? (
                    <>
                        Plan <span className="text-foreground font-mono">{team.planCode}</span>
                        {' · '}
                    </>
                ) : null}
                {state === 'no_plan'
                    ? 'No active plan — the platform gives the free tier on the owner’s next action.'
                    : state === 'no_staff_allowed'
                      ? 'The plan allows no staff.'
                      : `The plan allows ${formatCount(team.seatLimit ?? 0)} staff seats.`}{' '}
                Seats count active and suspended members plus invitations not yet expired
                {team.pendingInvites > 0
                    ? ` — ${formatCount(team.pendingInvites)} of them invitation${team.pendingInvites === 1 ? '' : 's'}`
                    : ''}
                .
            </p>
            {state === 'over_limit' ? (
                <p className="text-destructive">
                    Over the plan’s staff limit — usually after a downgrade. The platform cancels
                    the newest invitations, then suspends the newest staff, until it fits.
                </p>
            ) : null}
        </div>
    );
}

function MemberRow({
    member,
    businessType,
    businessName,
    timeZone,
    onChanged,
}: {
    member: TeamMember;
    businessType: TeamBusinessType;
    businessName: string;
    timeZone: string;
    onChanged: () => void;
}) {
    const name =
        member.displayName?.trim() || (member.status === 'invited' ? 'Invited person' : 'Unnamed member');
    const invite = member.invite;
    const address = invite?.address ?? null;

    return (
        <li className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{name}</span>
                    <Badge
                        variant={
                            member.status === 'suspended'
                                ? 'destructive'
                                : member.status === 'active'
                                  ? 'secondary'
                                  : 'outline'
                        }
                    >
                        {teamMemberStatusLabel(member.status)}
                    </Badge>
                    {member.status === 'invited' && member.invitationLive === false ? (
                        <Badge variant="outline">Expired — holds no seat</Badge>
                    ) : null}
                </div>

                {member.roles.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {member.roles.map((role) => (
                            <Badge key={role} variant="outline" className="font-normal">
                                {role}
                            </Badge>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-xs">No role recorded</p>
                )}

                <p className="text-muted-foreground text-xs">
                    {teamScopeLabel(member.scopeSummary)}
                    {member.joinedAt
                        ? ` · joined ${formatInstantInZone(member.joinedAt, timeZone) ?? member.joinedAt}`
                        : ''}
                </p>

                {member.status === 'suspended' ? (
                    <p className="text-xs">
                        Suspended {teamSuspendedReasonLabel(member.suspendedReason)}
                        {member.suspension?.byName ? ` (${member.suspension.byName})` : ''}
                        {member.suspension?.at
                            ? `, ${formatInstantInZone(member.suspension.at, timeZone) ?? member.suspension.at}`
                            : ''}
                        {member.suspendedReason !== 'admin'
                            ? ' — not an administrator’s to lift.'
                            : '.'}
                    </p>
                ) : null}

                {invite ? (
                    <div className="space-y-0.5 text-xs">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-muted-foreground">
                                Invited by {teamInviteChannelLabel(invite.channel)}:
                            </span>
                            {address ? (
                                <CopyableValue
                                    value={address}
                                    variant={address.includes('@') ? 'email' : 'phone'}
                                    label="invited address"
                                />
                            ) : (
                                <span className="text-muted-foreground">address not recorded</span>
                            )}
                        </div>
                        {invite.expiresAt ? (
                            <p className="text-muted-foreground">
                                {member.invitationLive === false ? 'Expired' : 'Expires'}{' '}
                                {formatInstantInZone(invite.expiresAt, timeZone) ?? invite.expiresAt}
                            </p>
                        ) : null}
                    </div>
                ) : null}

                {member.userId ? (
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground">Account</span>
                        <CopyableValue
                            value={member.userId}
                            label="staff member's user ID"
                            to={`/dashboard/users/${member.userId}`}
                        />
                    </div>
                ) : null}
            </div>

            <TeamMemberActions
                seat={member}
                target={{ memberId: member.id, name, businessName, businessType }}
                onDone={onChanged}
            />
        </li>
    );
}

/** A link to a business's Team tab, for the closure blocker and the user page. */
export function TeamTabLink({ to, children }: { to: string; children: ReactNode }) {
    return (
        <Link to={to} state={TEAM_TAB_STATE} className="text-foreground underline underline-offset-2">
            {children}
        </Link>
    );
}

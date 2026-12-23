import { TeamMemberActions } from '@/components/team/TeamMemberActions';
import { TeamTabLink } from '@/components/team/TeamPanel';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InfoHint } from '@/components/ui/info-hint';
import { formatInstantInZone } from '@/lib/format';
import {
    teamBusinessPath,
    teamMemberStatusLabel,
    teamSuspendedReasonLabel,
    type TeamMembership,
} from '@/types/team.types';

const BUSINESS_TYPE_LABELS: Record<string, string> = { vendor: 'Shop', agency: 'Agency' };

/**
 * `teamMemberships[]` on `GET /users/:userId` — the vendors and agencies this person works in
 * AS STAFF (team accounts, item 3 of the changelog's wi-admin section). Staff hold no
 * `vendor` / `agency` role, so the role profiles above cannot show it.
 *
 * Rendered only when the array is non-empty: it is `[]` for almost everyone, and an absent key
 * (an older wi-admin) has nothing to show either. Each business links to its Team tab; the
 * verbs are the roster's own (`TeamMemberActions`, `users.team.manage`).
 *
 * ⚠ A membership here can read `active` while the business's OWNER is suspended (O-26) — the
 * person is then locked out all the same. That is stated on the business's Team tab, which
 * knows the owner; this list does not, and does not guess.
 */
export function TeamMembershipsPanel({
    memberships,
    personName,
    timeZone,
    onChanged,
}: {
    memberships: TeamMembership[] | undefined;
    personName: string;
    timeZone: string;
    onChanged: () => void;
}) {
    if (!memberships || memberships.length === 0) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-1">
                    Works as staff
                    <InfoHint label="About staff seats">
                        The shops and agencies whose owner invited this person onto their team.
                        Active and suspended seats only. This is not a role on the account: the
                        person signs in as themselves and chooses the business as a workspace.
                    </InfoHint>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="divide-y rounded-lg border text-sm">
                    {memberships.map((membership) => {
                        const path = teamBusinessPath(membership);
                        const businessName = membership.businessName?.trim() || 'Unnamed business';
                        return (
                            <li
                                key={membership.memberId}
                                className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:justify-between"
                            >
                                <div className="min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {path ? (
                                            <TeamTabLink to={path}>{businessName}</TeamTabLink>
                                        ) : (
                                            <span className="font-medium">{businessName}</span>
                                        )}
                                        <Badge variant="outline">
                                            {BUSINESS_TYPE_LABELS[membership.businessType] ??
                                                membership.businessType}
                                        </Badge>
                                        <Badge
                                            variant={
                                                membership.status === 'suspended'
                                                    ? 'destructive'
                                                    : 'secondary'
                                            }
                                        >
                                            {teamMemberStatusLabel(membership.status)}
                                        </Badge>
                                    </div>
                                    {membership.roles.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {membership.roles.map((role) => (
                                                <Badge key={role} variant="outline" className="font-normal">
                                                    {role}
                                                </Badge>
                                            ))}
                                        </div>
                                    ) : null}
                                    <p className="text-muted-foreground text-xs">
                                        {membership.joinedAt
                                            ? `Joined ${formatInstantInZone(membership.joinedAt, timeZone) ?? membership.joinedAt}`
                                            : 'Join date not recorded'}
                                        {membership.status === 'suspended'
                                            ? ` · suspended ${teamSuspendedReasonLabel(membership.suspendedReason)}`
                                            : ''}
                                    </p>
                                </div>
                                <TeamMemberActions
                                    seat={membership}
                                    target={{
                                        memberId: membership.memberId,
                                        name: personName,
                                        businessName,
                                        businessType: membership.businessType,
                                    }}
                                    onDone={onChanged}
                                />
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
    );
}

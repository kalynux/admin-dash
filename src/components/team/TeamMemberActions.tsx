import { useState } from 'react';
import { Ban, RotateCcw, UserMinus } from 'lucide-react';

import { Can } from '@/components/auth/Can';
import {
    TeamMemberActionDialog,
    type TeamMemberTarget,
} from '@/components/team/TeamMemberActionDialog';
import { Button } from '@/components/ui/button';
import {
    canReinstateTeamMember,
    canRemoveTeamMember,
    canSuspendTeamMember,
    hasTeamMemberVerb,
    type TeamMemberVerb,
    type TeamSeatState,
} from '@/types/team.types';

/**
 * The administrator's verbs on one seat — on a business's roster and on a person's own
 * memberships alike.
 *
 * ⛔ **Two gates, both required**: `users.team.manage` (Support does not hold it — the buttons
 * are ABSENT, never disabled) **and** the seat's state (`canSuspendTeamMember` & co.).
 * Reinstate appears only on an ADMINISTRATOR's suspension; an owner's or a plan-quota
 * suspension shows its reason and offers nothing to lift it.
 */
export function TeamMemberActions({
    seat,
    target,
    onDone,
}: {
    seat: TeamSeatState;
    target: TeamMemberTarget;
    onDone: () => void;
}) {
    // The verb is fixed when the dialog opens, so a re-read underneath cannot switch it.
    const [verb, setVerb] = useState<TeamMemberVerb | null>(null);

    if (!hasTeamMemberVerb(seat)) return null;

    return (
        <Can permission="users.team.manage">
            <div className="flex flex-wrap gap-2">
                {canSuspendTeamMember(seat) ? (
                    <Button size="sm" variant="outline" onClick={() => setVerb('suspend')}>
                        <Ban className="size-4" />
                        Suspend
                    </Button>
                ) : null}
                {canReinstateTeamMember(seat) ? (
                    <Button size="sm" variant="outline" onClick={() => setVerb('reinstate')}>
                        <RotateCcw className="size-4" />
                        Reinstate
                    </Button>
                ) : null}
                {canRemoveTeamMember(seat) ? (
                    <Button size="sm" variant="outline" onClick={() => setVerb('remove')}>
                        <UserMinus className="size-4" />
                        Remove
                    </Button>
                ) : null}
            </div>
            {verb ? (
                <TeamMemberActionDialog
                    target={target}
                    verb={verb}
                    open
                    onOpenChange={(next) => setVerb(next ? verb : null)}
                    onDone={onDone}
                />
            ) : null}
        </Can>
    );
}

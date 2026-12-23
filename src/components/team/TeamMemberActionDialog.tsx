import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { AuthFormError } from '@/components/auth/AuthFormError';
import { FormField } from '@/components/common/FormField';
import { InlineLoader } from '@/components/common/Loading';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { pickFieldErrors } from '@/lib/field-errors';
import { formatCount } from '@/lib/format';
import { notify } from '@/lib/notify';
import {
    PLATFORM_CODE_TEAM_MEMBER_NOT_FOUND,
    PLATFORM_CODE_TEAM_MEMBER_STATUS_CONFLICT,
    PLATFORM_CODE_TEAM_SEAT_LIMIT_REACHED,
    actOnTeamMember,
} from '@/services/team.service';
import { ApiError, CODE_DEPENDENCY_UNAVAILABLE } from '@/types/api.types';
import {
    TEAM_MEMBER_REASON_MAX,
    TEAM_MEMBER_REASON_MIN,
    type TeamMemberVerb,
} from '@/types/team.types';

const schema = z.object({
    reason: z
        .string()
        .trim()
        .min(TEAM_MEMBER_REASON_MIN, `Write at least ${TEAM_MEMBER_REASON_MIN} characters`)
        .max(TEAM_MEMBER_REASON_MAX, `At most ${TEAM_MEMBER_REASON_MAX} characters`),
});

type Values = z.infer<typeof schema>;

const SERVER_FIELDS = ['reason'] as const;

/** The seat being acted on, as both the roster and the user page can describe it. */
export interface TeamMemberTarget {
    memberId: string;
    /** The person, as the screen names them. */
    name: string;
    businessName: string;
    businessType: 'vendor' | 'agency' | (string & {});
}

const COPY: Record<
    TeamMemberVerb,
    { title: (t: TeamMemberTarget) => string; submit: string; done: (t: TeamMemberTarget) => string }
> = {
    suspend: {
        title: (t) => `Suspend ${t.name} from ${t.businessName}`,
        submit: 'Suspend',
        done: (t) => `${t.name} is suspended from ${t.businessName}`,
    },
    reinstate: {
        title: (t) => `Reinstate ${t.name} at ${t.businessName}`,
        submit: 'Reinstate',
        done: (t) => `${t.name} is back at ${t.businessName}`,
    },
    remove: {
        title: (t) => `Remove ${t.name} from ${t.businessName}`,
        submit: 'Remove from the team',
        done: (t) => `${t.name} was removed from ${t.businessName}`,
    },
};

/**
 * `POST /team-members/:memberId/{suspend,reinstate,remove}` · **`users.team.manage`**
 * (`destructive`, tiers 1–2) — one administrator verb on one staff member.
 *
 * ── The reason is written for the OWNER ───────────────────────────────────────
 * jovi-mall writes it to the member's history, where the business owner reads why an
 * administrator acted inside their business — so the field says so. Required (3–500),
 * trimmed, the only key in the body.
 *
 * ── Refusals ──────────────────────────────────────────────────────────────────
 * - `TEAM_MEMBER_STATUS_CONFLICT` (409, `details.platformCode`) — the seat moved, or (on a
 *   reinstate) the suspension is the owner's or the plan's. Close and re-read: the roster
 *   will no longer offer the button.
 * - `TEAM_SEAT_LIMIT_REACHED` (409) — reinstate over the plan's limit. Stays open with
 *   `details.limit` / `details.used`, submit disabled: retrying changes nothing until a seat
 *   frees up.
 * - `404` — wi-admin's `NOT_FOUND`, or jovi-mall's `TEAM_MEMBER_NOT_FOUND` if the row vanished
 *   in between. Close and re-read.
 * - `502` / `503` — no answer came back; the page says never retry automatically, re-read
 *   first. Close, re-read, and say to check before trying again.
 */
export function TeamMemberActionDialog({
    target,
    verb,
    open,
    onOpenChange,
    onDone,
}: {
    target: TeamMemberTarget;
    verb: TeamMemberVerb;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Re-read whatever shows the seat — after a success, and after a stale refusal. */
    onDone: () => void;
}) {
    const [formError, setFormError] = useState<unknown>(null);
    const [seatLimit, setSeatLimit] = useState<{ limit?: number; used?: number } | null>(null);
    const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { reason: '' } });
    const copy = COPY[verb];
    const isAgency = target.businessType === 'agency';

    function close(next: boolean) {
        if (!next) {
            form.reset();
            setFormError(null);
            setSeatLimit(null);
        }
        onOpenChange(next);
    }

    async function onSubmit(values: Values) {
        setFormError(null);
        setSeatLimit(null);
        try {
            await actOnTeamMember(target.memberId, verb, { reason: values.reason });
            notify.success(copy.done(target));
            close(false);
            onDone();
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.platformCode === PLATFORM_CODE_TEAM_SEAT_LIMIT_REACHED) {
                    const limit = error.details?.limit;
                    const used = error.details?.used;
                    setSeatLimit({
                        ...(typeof limit === 'number' ? { limit } : {}),
                        ...(typeof used === 'number' ? { used } : {}),
                    });
                    return;
                }
                if (error.platformCode === PLATFORM_CODE_TEAM_MEMBER_STATUS_CONFLICT) {
                    notify.warning('This staff member’s status changed', {
                        description:
                            verb === 'reinstate'
                                ? 'Their suspension is no longer one an administrator can lift — it may be the owner’s or the plan’s. The team has been re-read.'
                                : 'Someone changed them while this was open. The team has been re-read.',
                    });
                    close(false);
                    onDone();
                    return;
                }
                if (error.isNotFound || error.platformCode === PLATFORM_CODE_TEAM_MEMBER_NOT_FOUND) {
                    notify.warning('This staff member is no longer on the team', {
                        description: 'The team has been re-read.',
                    });
                    close(false);
                    onDone();
                    return;
                }
                if (error.code === CODE_DEPENDENCY_UNAVAILABLE) {
                    notify.warning('The platform did not answer', {
                        description:
                            'It may or may not have acted. The team has been re-read — check it before trying again.',
                    });
                    close(false);
                    onDone();
                    return;
                }
                const fields = pickFieldErrors(error, SERVER_FIELDS);
                if (fields.reason) {
                    form.setError('reason', { message: fields.reason });
                    return;
                }
            }
            setFormError(error);
        }
    }

    return (
        <Dialog open={open} onOpenChange={close}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{copy.title(target)}</DialogTitle>
                    <DialogDescription>
                        {verb === 'suspend'
                            ? `They lose access to ${target.businessName} on their next request${
                                  isAgency ? ', and are cut off the live map at once' : ''
                              }. Their seat stays held. An administrator can reinstate them later.`
                            : verb === 'reinstate'
                              ? `They regain access to ${target.businessName}. Only an administrator’s suspension can be lifted here, and they must fit the plan’s staff limit.`
                              : `Final — coming back takes a new invitation from the owner. Their seat comes free${
                                    isAgency ? ', and they are cut off the live map at once' : ''
                                }.`}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        id="team-member-reason"
                        label="Reason"
                        error={form.formState.errors.reason?.message}
                        hint={`The business owner reads this in their team history — write it for them. ${TEAM_MEMBER_REASON_MIN}–${TEAM_MEMBER_REASON_MAX} characters.`}
                    >
                        {(field) => (
                            <Textarea
                                rows={3}
                                maxLength={TEAM_MEMBER_REASON_MAX}
                                {...field}
                                {...form.register('reason')}
                            />
                        )}
                    </FormField>

                    {seatLimit ? (
                        <div
                            role="alert"
                            className="border-warning/40 bg-warning/10 space-y-1 rounded-lg border px-3 py-2 text-sm"
                        >
                            <p className="font-medium">
                                {target.businessName} is at its plan’s staff limit. Nothing changed.
                            </p>
                            <p className="text-muted-foreground">
                                {seatLimit.limit !== undefined && seatLimit.used !== undefined
                                    ? `${formatCount(seatLimit.used)} of ${formatCount(seatLimit.limit)} seats are used. `
                                    : ''}
                                A seat must free up, or the plan must allow more staff, before{' '}
                                {target.name} can come back.
                            </p>
                        </div>
                    ) : null}

                    {formError ? <AuthFormError error={formError} /> : null}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => close(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={verb === 'reinstate' ? 'default' : 'destructive'}
                            disabled={form.formState.isSubmitting || seatLimit !== null}
                        >
                            {form.formState.isSubmitting ? <InlineLoader /> : null}
                            {copy.submit}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

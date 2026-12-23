import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    Ban,
    BotOff,
    DoorClosed,
    KeyRound,
    LogIn,
    Pencil,
    RotateCcw,
    RotateCw,
    Send,
} from 'lucide-react';

import { Can } from '@/components/auth/Can';
import { CodRestrictionPanel } from '@/components/cod/CodRestrictionPanel';
import { PartyLogsLink } from '@/components/system/PartyLogsLink';
import { ErrorState } from '@/components/common/DataState';
import { DetailSkeleton } from '@/components/common/Loading';
import { PageContainer } from '@/components/layout/PageContainer';
import { EditIdentifiersDialog } from '@/components/users/EditIdentifiersDialog';
import { RequestRoleClosureDialog } from '@/components/users/RequestRoleClosureDialog';
import { ResetBotMemoryDialog } from '@/components/users/ResetBotMemoryDialog';
import { RestoreUserDialog } from '@/components/users/RestoreUserDialog';
import { RoleClosureRequestsPanel } from '@/components/users/RoleClosureRequestsPanel';
import { RoleProfilesPanel } from '@/components/users/RoleProfilesPanel';
import { TeamMembershipsPanel } from '@/components/team/TeamMembershipsPanel';
import {
    SendCredentialLinkDialog,
    type CredentialLinkKind,
} from '@/components/users/SendCredentialLinkDialog';
import { SendTelegramDialog } from '@/components/users/SendTelegramDialog';
import { SuspendUserDialog } from '@/components/users/SuspendUserDialog';
import { ClosurePanel } from '@/components/users/ClosurePanel';
import { SuspensionPanel } from '@/components/users/SuspensionPanel';
import { UserActivityPanel } from '@/components/users/UserActivityPanel';
import { UserStatusBadge } from '@/components/users/UserStatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAsyncData } from '@/hooks/use-async-data';
import { resolveTimeZone } from '@/lib/datetime';
import { formatInstantInZone } from '@/lib/format';
import {
    getUser,
    getUserCodRestriction,
    liftUserCodRestriction,
    listRoleClosureRequests,
    restrictUserCod,
} from '@/services/users.service';
import { useAdmin, useCan } from '@/store';
import { ApiError, CODE_CLIENT_INVALID_ID } from '@/types/api.types';
import { RoleBadges } from '@/components/users/RoleBadges';
import type { CodRestriction } from '@/types/cod-restriction.types';
import {
    customerCodRestriction,
    isClosableRole,
    isMissingProfile,
    userDisplayName,
    type ClosableRole,
    type UserDetail as UserDetailRecord,
} from '@/types/users.types';
import { CopyableId } from '@/components/common/CopyableId';
import { CopyableValue } from '@/components/common/CopyableValue';

/** Ids on this service are 24-hex ObjectIds, validated at the service's edge. */
const OBJECT_ID = /^[0-9a-f]{24}$/i;

/**
 * `GET /users/:userId` — one account, and what has been done to it.
 *
 * ── Two tabs, and why the second is conditional ───────────────────────────────
 * Account is a read of one endpoint. Activity is a read of another with a
 * **stricter guard**: `users.read` AND `audit.read`, in `all` mode. The tab is
 * therefore not rendered at all without both, rather than rendered and then
 * refusing — the sidebar follows the same rule, and a tab whose only content is a
 * denial teaches people the screen is broken.
 *
 * It also fetches lazily. Radix unmounts an inactive tab's content, so the
 * activity request is only made when somebody opens it.
 *
 * ── Every write refetches; nothing is merged ──────────────────────────────────
 * The three writes are delegated and answer **jovi-mall's flat DTO** —
 * `suspendedAt`/`suspendedReason`/`suspendedBy`, no `profiles` — rather than the
 * nested `suspension` this endpoint returns. Merging one into the other needs a
 * second mapper that can drift from the first, so a successful write just calls
 * `reload()`. The activity feed reloads with it, since the write is what put a new
 * row in it.
 *
 * The COD restriction is the exception, and for the opposite reason: its writes
 * answer the **same** report the page shows, so the answer replaces the state
 * directly — see `codWritten`.
 */
export function UserDetail() {
    const { userId = '' } = useParams();

    /**
     * Validated **before the fetching component mounts**, not inside it.
     *
     * A malformed id is a `400 VALIDATION_ERROR` at the service's edge, and this
     * only happens when somebody edits the URL or follows a broken link — so the
     * round trip buys nothing. Checking it inside the screen would not do: hooks
     * cannot be conditional, so the read would already have been issued by the
     * time an early return could refuse it.
     */
    if (!OBJECT_ID.test(userId)) return <InvalidUserId />;

    return <UserDetailScreen userId={userId} />;
}

function InvalidUserId() {
    return (
        <PageContainer title="User not found">
            <ErrorState
                error={
                    new ApiError({
                        status: 400,
                        code: CODE_CLIENT_INVALID_ID,
                        category: 'validation',
                        message: 'That is not a valid user id. Ids are 24 hexadecimal characters.',
                    })
                }
            />
            <BackLink />
        </PageContainer>
    );
}

function UserDetailScreen({ userId }: { userId: string }) {
    const admin = useAdmin();
    const can = useCan();
    const timeZone = resolveTimeZone(admin.timezone);

    const [editing, setEditing] = useState(false);
    const [suspending, setSuspending] = useState(false);
    const [restoring, setRestoring] = useState(false);
    /**
     * Which credential dialog is open, or `null`. One piece of state rather than
     * two booleans, because the two sends are mutually exclusive and a pair of
     * flags could represent "both open" — a state that has no meaning here.
     */
    const [sending, setSending] = useState<CredentialLinkKind | null>(null);
    const [messaging, setMessaging] = useState(false);
    const [resettingBot, setResettingBot] = useState(false);
    /** The role whose closure is being requested, or `null`. */
    const [closingRole, setClosingRole] = useState<ClosableRole | null>(null);
    const [activityToken, setActivityToken] = useState(0);
    /**
     * What a COD-restriction write (or its re-read) last answered, **and the
     * record it was answered over**. It wins only while that same record is on
     * screen: any later load — Refresh, another write's reconcile — brings a
     * newer answer from the service and this one is dropped, so a stale local
     * value can never outlive the read that supersedes it.
     */
    const [codWritten, setCodWritten] = useState<{
        over: UserDetailRecord;
        restriction: CodRestriction | null;
    } | null>(null);

    const user = useAsyncData(`/users/${userId}`, (signal) => getUser(userId, { signal }));
    const closureRequests = useAsyncData(`/users/${userId}/closure-requests`, (signal) =>
        listRoleClosureRequests(userId, { signal }),
    );

    /** One write moves both reads: the record, and the trail that just gained a row. */
    function reconcile() {
        user.reload();
        setActivityToken((current) => current + 1);
    }

    /** A closure write moves the request list and the trail; never the profiles. */
    function reconcileClosures() {
        closureRequests.reload();
        setActivityToken((current) => current + 1);
    }

    if (user.isLoading) {
        return (
            <PageContainer title="User">
                <DetailSkeleton />
            </PageContainer>
        );
    }

    if (!user.data) {
        return (
            <PageContainer title="User">
                {/* A `404` here is the denial for a record outside your scope as well
                    as one that does not exist — `ErrorState` already renders that as a
                    calm "not available to you" rather than a fault. */}
                <ErrorState error={user.error} onRetry={user.reload} deniedTitle="No such user" />
                <BackLink />
            </PageContainer>
        );
    }

    const record = user.data;
    const canSeeActivity = can(['users.read', 'audit.read'], 'all');
    /**
     * ⚠ **A closed account offers no action at all**, and each one fails a
     * different way (`account-closure.md`, `users.md` § suspend):
     *
     * - **Suspend / Restore** — both compare-and-set from a status a closed row
     *   is not in, so both answer `409 USER_STATUS_CONFLICT`, whose copy here is
     *   *"another administrator changed this account first"*. False on this row.
     * - **Reset / sign-in link** — refused for any non-`active` account with
     *   `409 AUTH_ACCOUNT_SUSPENDED` and the sentence *"this account is
     *   suspended"*. Also false.
     * - **Telegram** — closure deleted the messaging connections, so there is
     *   nobody to send to.
     * - **Edit login details** — ⛔ the one that *succeeds*, which is why it is
     *   the one that matters. Neither service guards it, so an identifier could
     *   be written back onto an anonymised row that can never sign in again —
     *   re-identifying a person who closed their account, and squatting the
     *   address or number so they cannot use it on a new one.
     *
     * `ClosurePanel` says why the actions are gone; hiding rather than disabling
     * follows the suspended-account rule below, where the only outcome is an error.
     */
    const closed = record.status === 'closed';
    /**
     * The bot keeps its memory on the **customer profile**, so an account with
     * no customer role — or one whose `users` row claims the role while the
     * profile is missing — answers `404 AUTH_PROFILE_NOT_FOUND`. Hidden rather
     * than offered-and-refused, the rule the sign-in link follows.
     *
     * ⚠ **Deliberately NOT gated on status, unlike every other action here.**
     * jovi-mall checks only that the user exists, so the reset works on a
     * suspended and on a closed account, and touches nothing either keeps.
     * The product owner chose to offer it in every state (2026-09-27) — so do
     * not "tidy" it under the `!closed` or `status !== 'suspended'` guards.
     */
    const customerProfile = record.profiles.find((profile) => profile.role === 'customer');
    const hasBotMemory =
        record.roles.includes('customer') &&
        !(customerProfile && isMissingProfile(customerProfile));
    /**
     * Role closure (jovi-mall ADR-A10) is offered per held role, on an **active**
     * account only — jovi-mall refuses a suspended or closed one with
     * `USER_STATUS_CONFLICT`, so the button would have no other outcome. A role
     * with a request already waiting shows that instead of a second button. A
     * closed role needs no rule here: it disappears from `roles`/`profiles`.
     */
    const pendingRoles = new Set(
        (closureRequests.data ?? [])
            .filter((request) => request.status === 'pending')
            .map((request) => request.role),
    );
    /**
     * The customer's COD restriction (2026-10-10). `undefined` — no customer
     * role, a missing customer profile, or a service older than the field —
     * means there is nothing to show a switch for, so the panel is **omitted**:
     * all three routes answer `404 AUTH_PROFILE_NOT_FOUND` there. The state
     * rides on the detail already loaded, so the badge costs no request.
     */
    const storedCodRestriction = customerCodRestriction(record);
    const codRestriction =
        codWritten?.over === record ? codWritten.restriction : storedCodRestriction;

    return (
        <PageContainer
            title={userDisplayName(record)}
            description={<CopyableId value={record.id} label="user ID" truncate={false} />}
            actions={
                <>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={user.reload}
                        disabled={user.isRefreshing}
                    >
                        <RotateCw className="size-4" />
                        Refresh
                    </Button>

                    {/* Shown on a closed account too: its old lines are still evidence. */}
                    <PartyLogsLink userId={record.id} />

                    {!closed ? (
                        <Can permission="users.update">
                            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                                <Pencil className="size-4" />
                                Edit login details
                            </Button>
                        </Can>
                    ) : null}

                    {/*
                      One permission, two directions — `users.suspend` governs both.
                      Which button is offered follows the record's status, so an
                      account can never be offered both at once.
                    */}
                    {/*
                      Credential recovery — two acts, two permissions, and the
                      split is load-bearing. A reset link grants nothing until the
                      person chooses a password; a sign-in link IS a session. A
                      tier granted "help people back in" must not silently also
                      get "sign in as a customer".

                      Both are hidden on a suspended account: the platform refuses
                      with AUTH_ACCOUNT_SUSPENDED, so offering them would be a
                      button whose only outcome is an error. A closed account is
                      refused with the same code — see `closed` above.
                    */}
                    {record.status !== 'suspended' && !closed ? (
                        <>
                            <Can permission="users.password.reset">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSending('password-reset')}
                                >
                                    <KeyRound className="size-4" />
                                    Send reset link
                                </Button>
                            </Can>

                            {/*
                              Customers only — jovi-mall scopes every session this
                              flow mints to `customer` as a literal, so on any other
                              role the button's only outcome is
                              USER_LOGIN_LINK_ROLE_UNSUPPORTED. Hidden rather than
                              offered-and-refused.
                            */}
                            {/*
                              One message, one person — NOT a broadcast, whatever
                              the old `broadcast.send` name implied. There is no
                              audience, no scheduling and no delivery record: the
                              audit row is the only trace a send ever leaves, and
                              it keeps the whole message body.
                            */}
                            <Can permission="messaging.telegram.send">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setMessaging(true)}
                                >
                                    <Send className="size-4" />
                                    Message on Telegram
                                </Button>
                            </Can>

                            {record.roles.includes('customer') ? (
                                <Can permission="users.login_link.send">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSending('login')}
                                    >
                                        <LogIn className="size-4" />
                                        Send sign-in link
                                    </Button>
                                </Can>
                            ) : null}
                        </>
                    ) : null}

                    {/*
                      Support holds this too — the only `users.*` write it does,
                      on purpose: the complaint is a Support ticket and this is
                      the remedy. Gate on the permission, never on tier.
                    */}
                    {hasBotMemory ? (
                        <Can permission="users.bot_memory.reset">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setResettingBot(true)}
                            >
                                <BotOff className="size-4" />
                                Reset bot memory
                            </Button>
                        </Can>
                    ) : null}

                    {!closed ? (
                        <Can permission="users.suspend">
                            {record.status === 'suspended' ? (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRestoring(true)}
                                >
                                    <RotateCcw className="size-4" />
                                    Restore
                                </Button>
                            ) : (
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setSuspending(true)}
                                >
                                    <Ban className="size-4" />
                                    Suspend
                                </Button>
                            )}
                        </Can>
                    ) : null}
                </>
            }
        >
            <BackLink />

            <Tabs defaultValue="account" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="account">Account</TabsTrigger>
                    {canSeeActivity ? <TabsTrigger value="activity">Activity</TabsTrigger> : null}
                </TabsList>

                <TabsContent value="account" className="space-y-4">
                    {/* Keyed on `status`, never on the object alone: the service sends
                        `null` here on an active account precisely so a stale reason
                        cannot read as a current suspension. */}
                    {record.status === 'suspended' && record.suspension ? (
                        <SuspensionPanel suspension={record.suspension} timeZone={timeZone} />
                    ) : null}

                    {/* `closedAt` pairs with `status` the same way, so it is keyed the
                        same way — but the panel renders on `status` ALONE, not on the
                        instant. The contract types `closedAt` as `ISO-8601 | null`, so a
                        closed account whose date was never recorded still needs the
                        explanation: the identifiers below it are erased and not
                        recoverable, and without this the row reads as a broken payload. */}
                    {record.status === 'closed' ? (
                        <ClosurePanel closedAt={record.closedAt} timeZone={timeZone} />
                    ) : null}

                    <Card>
                        <CardHeader>
                            <CardTitle>Account</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
                                {/*
                                  ⚠ Both identifiers are individually optional and
                                  only the pair is guaranteed, so a `null` here is
                                  routine — `CopyableValue` renders `NotSet` for it
                                  itself, which is why the `?? <NotSet />` is gone
                                  rather than wrapped around a second fallback. The
                                  local `NotSet` these two were the only users of
                                  went with them; the shared one it duplicated
                                  renders the identical span.

                                  Neither shortens: the h1 above may already be one
                                  of these two standing in for a name, and this is
                                  where they are values.
                                */}
                                <dt className="text-muted-foreground">Email</dt>
                                <dd>
                                    <CopyableValue
                                        variant="email"
                                        value={record.email}
                                        label="user email"
                                    />
                                </dd>

                                <dt className="text-muted-foreground">Phone</dt>
                                <dd>
                                    <CopyableValue
                                        variant="phone"
                                        value={record.phone}
                                        label="user phone"
                                    />
                                </dd>

                                <dt className="text-muted-foreground">Status</dt>
                                <dd>
                                    <UserStatusBadge status={record.status} />
                                </dd>

                                <dt className="text-muted-foreground">Roles</dt>
                                <dd>
                                    <RoleBadges roles={record.roles} />
                                </dd>

                                <dt className="text-muted-foreground">Created</dt>
                                <dd>{formatInstantInZone(record.createdAt, timeZone) ?? '—'}</dd>

                                <dt className="text-muted-foreground">Last updated</dt>
                                <dd>{formatInstantInZone(record.updatedAt, timeZone) ?? '—'}</dd>

                                <dt className="text-muted-foreground">User id</dt>
                                {/*
                                  The same id the page description carries, and it
                                  keeps its own affordance for the same reason the
                                  vendor, agency and agent screens do: this row is
                                  where somebody reading the account looks for it.
                                  `truncate={false}` — it is whole today.
                                */}
                                <dd>
                                    <CopyableValue
                                        value={record.id}
                                        label="user ID"
                                        truncate={false}
                                    />
                                </dd>
                            </dl>
                        </CardContent>
                    </Card>

                    {/*
                      Shown on a suspended account — neither service refuses it
                      there, and a restriction set before a restore is a real
                      use. On a closed one the state stays visible and the
                      button goes, by the rule `closed` states above: the row
                      can never sign in again, so there is no order to stop.
                    */}
                    {codRestriction !== undefined ? (
                        <CodRestrictionPanel
                            subject="customer"
                            subjectName={userDisplayName(record)}
                            restriction={codRestriction}
                            permission="users.cod.restrict"
                            timeZone={timeZone}
                            offerWrite={!closed}
                            actions={{
                                read: () => getUserCodRestriction(record.id),
                                restrict: (body) => restrictUserCod(record.id, body),
                                lift: (body) => liftUserCodRestriction(record.id, body),
                            }}
                            onChanged={(report) => {
                                setCodWritten({ over: record, restriction: report.restriction });
                                setActivityToken((token) => token + 1);
                            }}
                        />
                    ) : null}

                    <RoleProfilesPanel
                        profiles={record.profiles}
                        timeZone={timeZone}
                        renderActions={(profile) => {
                            const role = profile.role;
                            if (record.status !== 'active' || !isClosableRole(role)) return null;
                            if (pendingRoles.has(role)) {
                                return (
                                    <a
                                        href="#role-closure-requests"
                                        className="text-muted-foreground text-xs underline underline-offset-2"
                                    >
                                        Closure requested
                                    </a>
                                );
                            }
                            return (
                                <Can permission="users.close">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setClosingRole(role)}
                                    >
                                        <DoorClosed className="size-4" />
                                        Request closure
                                    </Button>
                                </Can>
                            );
                        }}
                    />

                    {/*
                      The businesses this person works in AS STAFF (team accounts). Not a
                      role, so not above. A verb writes a `users.team.*` row against this
                      account, which is why it reconciles the trail as well as the record.
                    */}
                    <TeamMembershipsPanel
                        memberships={record.teamMemberships}
                        personName={userDisplayName(record)}
                        timeZone={timeZone}
                        onChanged={reconcile}
                    />

                    <RoleClosureRequestsPanel
                        userId={record.id}
                        requests={closureRequests.data}
                        error={closureRequests.error}
                        isLoading={closureRequests.isLoading}
                        onRetry={closureRequests.reload}
                        timeZone={timeZone}
                        onChanged={reconcileClosures}
                    />

                    {/*
                      Stated in the open, not hidden behind an info icon, because three
                      `users.*` permissions an Admin genuinely holds have no endpoint
                      behind them — and somebody who holds a permission reasonably goes
                      looking for the button. Each is unbuilt for a recorded reason.
                    */}
                    <p className="text-muted-foreground bg-muted/40 rounded-lg border p-3 text-xs leading-relaxed">
                        Login details, suspension and reinstatement are everything this screen can
                        change on the account itself — resetting the bot&rsquo;s memory and
                        restricting cash on delivery touch none of it. There is deliberately no role editor, no force sign-out and no
                        password reset: removing a role would strand the records it owns, the
                        platform issues stateless tokens with no session to revoke — suspending
                        already blocks the next request on every device — and it has no
                        administrator-initiated password flow.
                    </p>
                </TabsContent>

                {canSeeActivity ? (
                    <TabsContent value="activity">
                        <UserActivityPanel
                            userId={record.id}
                            timeZone={timeZone}
                            reloadToken={activityToken}
                        />
                    </TabsContent>
                ) : null}
            </Tabs>

            <EditIdentifiersDialog
                user={record}
                open={editing}
                onOpenChange={setEditing}
                onUpdated={reconcile}
            />
            <SuspendUserDialog
                user={record}
                open={suspending}
                onOpenChange={setSuspending}
                onSuspended={reconcile}
            />
            <RestoreUserDialog
                user={record}
                open={restoring}
                onOpenChange={setRestoring}
                onRestored={reconcile}
            />
            {/*
              Keyed on `sending` so switching between the two kinds remounts the
              form — a channel and a reason chosen for a reset link must not
              carry over into a sign-in link, which is a materially different act.
              Nothing about the user record changes, so this reloads the activity
              feed rather than the account.
            */}
            {/*
              Nothing on the account reflects a reset, so only the trail reloads.
            */}
            <ResetBotMemoryDialog
                user={record}
                open={resettingBot}
                onOpenChange={setResettingBot}
                onReset={() => setActivityToken((token) => token + 1)}
            />
            {/* Keyed on the role so a reason typed for one role never carries
                over to another — the user reads it verbatim. */}
            {closingRole ? (
                <RequestRoleClosureDialog
                    key={closingRole}
                    user={record}
                    role={closingRole}
                    open
                    onOpenChange={(next) => setClosingRole(next ? closingRole : null)}
                    onRequested={reconcileClosures}
                    onStale={() => {
                        reconcile();
                        closureRequests.reload();
                    }}
                />
            ) : null}
            <SendTelegramDialog
                user={record}
                open={messaging}
                onOpenChange={setMessaging}
                onSent={() => setActivityToken((token) => token + 1)}
            />
            {sending ? (
                <SendCredentialLinkDialog
                    key={sending}
                    user={record}
                    kind={sending}
                    open
                    onOpenChange={(next) => setSending(next ? sending : null)}
                    onSent={() => setActivityToken((token) => token + 1)}
                />
            ) : null}
        </PageContainer>
    );
}

function BackLink() {
    return (
        <Link
            to="/dashboard/users"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
        >
            <ArrowLeft className="size-4" />
            All users
        </Link>
    );
}


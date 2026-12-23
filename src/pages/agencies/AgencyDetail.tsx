import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Power, PowerOff } from 'lucide-react';

import { AccountPanel } from '@/components/accounts/AccountPanel';
import { AccountStatementButton } from '@/components/accounts/AccountStatementDialog';
import { AgencyActivityPanel } from '@/components/agencies/AgencyActivityPanel';
import { AgencyCascadeNotice } from '@/components/agencies/AgencyCascadeNotice';
import { AgencyCodLimitPanel } from '@/components/agencies/AgencyCodLimitPanel';
import {
    AgencyKycPanel,
    AgencyOverviewPanel,
    AgencyPoliciesPanel,
} from '@/components/agencies/AgencyProfilePanels';
import { AgencyRosterPanel } from '@/components/agencies/AgencyRosterPanel';
import {
    DeactivateAgencyDialog,
    ReactivateAgencyDialog,
} from '@/components/agencies/AgencyWriteDialogs';
import { ReviewAgencyVerificationDialog } from '@/components/verification/ReviewAgencyVerificationDialog';
import { VerificationPanel } from '@/components/verification/VerificationPanel';
import { Can } from '@/components/auth/Can';
import { CodRestrictionPanel } from '@/components/cod/CodRestrictionPanel';
import { PartyLogsLink } from '@/components/system/PartyLogsLink';
import { ContractHistoryPanel } from '@/components/contracts/ContractHistoryPanel';
import { ErrorState } from '@/components/common/DataState';
import { DetailSkeleton } from '@/components/common/Loading';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { ReviewsPanel } from '@/components/reviews/ReviewsPanel';
import { AgencyClaimsPanel } from '@/components/agencies/AgencyClaimsPanel';
import { TeamPanel } from '@/components/team/TeamPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAsyncData } from '@/hooks/use-async-data';
import { resolveTimeZone } from '@/lib/datetime';
import { ACCOUNT_READ_PERMISSIONS } from '@/services/accounts.service';
import {
    getAgency,
    getAgencyCodRestriction,
    liftAgencyCodRestriction,
    restrictAgencyCod,
} from '@/services/agencies.service';
import { useAdmin, useCan } from '@/store';
import { ApiError, CODE_CLIENT_INVALID_ID } from '@/types/api.types';
import {
    agencyDisplayName,
    canDeactivateAgency,
    canReactivateAgency,
    canVerifyAgency,
    type AgencyCascadeResult,
    type AgencyDetail as AgencyDetailRecord,
} from '@/types/agencies.types';
import type { CodRestriction } from '@/types/cod-restriction.types';
import { initialTabFromState } from '@/types/team.types';
import { getUser } from '@/services/users.service';
import { CopyableId } from '@/components/common/CopyableId';

const OBJECT_ID = /^[0-9a-f]{24}$/i;

/**
 * `GET /agencies/:agencyId` — one delivery agency, and everything an
 * administrator may do to it.
 *
 * ── Eight tabs, three of them conditional ─────────────────────────────────────
 * Overview, Verification, Terms, Cash on delivery and Contract history all read
 * what `agencies.read` already bought (the COD limit, 2026-10-02, is read with
 * `agencies.read` alone; only its pin and release need more), which the module
 * gate required. Three ask for more, and each is **omitted** rather than rendered and then refusing — a tab
 * whose only content is a denial teaches people the screen is broken:
 *
 *  - **Roster** additionally needs `agents.read`: its rows carry agent names,
 *    statuses, KYC and ban state, so without it this would be a second door onto
 *    the agent directory.
 *  - **Account** needs all three of `ACCOUNT_READ_PERMISSIONS` — earnings,
 *    billing and COD are three different grants, which is why the composite lives
 *    on its own mount rather than on `/agencies`.
 *  - **Activity** needs `audit.read` beside `agencies.read`, for the same reason:
 *    requiring only the domain read would make it a second door onto the audit
 *    trail that bypasses the permission governing it.
 *
 * Tabs also fetch lazily — Radix unmounts an inactive tab's content — so the
 * roster and the history are only requested when somebody opens them.
 *
 * ── Every write refetches; nothing is merged ──────────────────────────────────
 * All three writes are delegated and answer jovi-mall's own narrower DTO rather
 * than this read's shape. Merging one needs a second mapper that can drift from
 * the first, so a successful write calls `reload()` and bumps the tokens the
 * panels are keyed on.
 *
 * The cascade counts are the exception, held in state rather than refetched: they
 * exist on their own write's response and **nowhere else**.
 *
 * The COD restriction (2026-10-10) is the other one, for the opposite reason:
 * its writes answer the **same** report the tab shows, so the answer replaces
 * the state directly — see `codWritten`.
 */
export function AgencyDetail() {
    const { agencyId = '' } = useParams();

    /**
     * Validated **before the fetching component mounts**, not inside it.
     *
     * A malformed id is a `400 VALIDATION_ERROR` at the service's edge, and this
     * only happens when somebody edits the URL or follows a broken link — so the
     * round trip buys nothing. Checking it inside the screen would not do: hooks
     * cannot be conditional, so the read would already have been issued by the
     * time an early return could refuse it.
     */
    if (!OBJECT_ID.test(agencyId)) return <InvalidAgencyId />;

    return <AgencyDetailScreen agencyId={agencyId} />;
}

function InvalidAgencyId() {
    return (
        <PageContainer title="Agency not found">
            <ErrorState
                error={
                    new ApiError({
                        status: 400,
                        code: CODE_CLIENT_INVALID_ID,
                        category: 'validation',
                        message: 'That is not a valid agency id. Ids are 24 hexadecimal characters.',
                    })
                }
            />
            <BackLink />
        </PageContainer>
    );
}

function AgencyDetailScreen({ agencyId }: { agencyId: string }) {
    const admin = useAdmin();
    const can = useCan();
    const timeZone = resolveTimeZone(admin.timezone);
    const location = useLocation();

    // `{ tab: 'team' }` may arrive in router state (a closure blocker, a person's staff seat).
    const [tab, setTab] = useState(() => initialTabFromState(location.state, ['team']) ?? 'overview');
    const [reviewing, setReviewing] = useState(false);
    const [deactivating, setDeactivating] = useState(false);
    const [reactivating, setReactivating] = useState(false);

    const [cascade, setCascade] = useState<{
        result: AgencyCascadeResult;
        direction: 'deactivate' | 'reactivate';
    } | null>(null);
    const [rosterToken, setRosterToken] = useState(0);
    /**
     * What a COD-restriction write (or its re-read) last answered, **and the
     * record it was answered over**. It wins only while that same record is on
     * screen; any later load brings the service's own newer answer.
     */
    const [codWritten, setCodWritten] = useState<{
        over: AgencyDetailRecord;
        restriction: CodRestriction | null;
    } | null>(null);

    const agency = useAsyncData(`/agencies/${agencyId}`, (signal) =>
        getAgency(agencyId, { signal }),
    );

    /** One write moves two reads: the record, and the roster it may have changed. */
    function reconcile() {
        agency.reload();
        setRosterToken((current) => current + 1);
    }

    function reconcileCascade(
        result: AgencyCascadeResult,
        direction: 'deactivate' | 'reactivate',
    ) {
        setCascade({ result, direction });
        reconcile();
    }

    if (agency.isLoading) {
        return (
            <PageContainer title="Agency">
                <DetailSkeleton />
            </PageContainer>
        );
    }

    if (!agency.data) {
        return (
            <PageContainer title="Agency">
                {/* A `404` here is the denial for a record outside your scope as well
                    as one that does not exist — `ErrorState` already renders that as a
                    calm "not available to you" rather than a fault. */}
                <ErrorState
                    error={agency.error}
                    onRetry={agency.reload}
                    deniedTitle="No such agency"
                />
                <BackLink />
            </PageContainer>
        );
    }

    const record = agency.data;
    const canSeeRoster = can(['agencies.read', 'agents.read'], 'all');
    // Three permissions, `all` mode — the composite is why `/accounts` needs its
    // own mount rather than living on `/agencies`.
    const canSeeAccount = can(ACCOUNT_READ_PERMISSIONS, 'all');
    const canSeeActivity = can(['agencies.read', 'audit.read'], 'all');
    // The delivery reviews that rate this agency — internal, never public.
    const canSeeReviews = can('reviews.read');
    // `undefined` only against a wi-admin older than 2026-10-10, which has no
    // such routes either — the switch is then omitted, not shown as "off".
    const codRestriction =
        codWritten?.over === record ? codWritten.restriction : record.codRestriction;

    return (
        <PageContainer
            title={agencyDisplayName(record)}
            description={<CopyableId value={record.id} label="agency ID" truncate={false} />}
            actions={
                <>
                    {/*
                      ⚠ **No verification shortcut in this toolbar, deliberately** —
                      the Verification tab is unconditional and carries the verdict
                      beside the evidence. `canVerifyAgency` still gates the verdict
                      itself on the tab, because both outcomes are only reachable
                      while the agency is pending.
                    */}

                    {/* Every tier, Support included — so in the header, never inside the Account tab. */}
                    <AccountStatementButton
                        ownerType="agency"
                        ownerId={record.id}
                        timeZone={timeZone}
                    />

                    <PartyLogsLink userId={record.userId} />

                    <Can permission="agencies.reactivate">
                        {canReactivateAgency(record) ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setReactivating(true)}
                            >
                                <Power className="size-4" />
                                Reactivate
                            </Button>
                        ) : null}
                    </Can>

                    <Can permission="agencies.deactivate">
                        {canDeactivateAgency(record) ? (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDeactivating(true)}
                            >
                                <PowerOff className="size-4" />
                                Deactivate
                            </Button>
                        ) : null}
                    </Can>
                </>
            }
        >
            <BackLink />

            {cascade ? (
                <AgencyCascadeNotice
                    result={cascade.result}
                    direction={cascade.direction}
                    onDismiss={() => setCascade(null)}
                />
            ) : null}

            <Tabs value={tab} onValueChange={setTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="verification">Verification</TabsTrigger>
                    {/* Staff (team accounts) — part of this payload, so on `agencies.read`. */}
                    <TabsTrigger value="team">Team</TabsTrigger>
                    <TabsTrigger value="terms">Terms</TabsTrigger>
                    <TabsTrigger value="cod">Cash on delivery</TabsTrigger>
                    {canSeeRoster ? <TabsTrigger value="roster">Roster</TabsTrigger> : null}
                    <TabsTrigger value="history">Contract history</TabsTrigger>
                    {canSeeReviews ? <TabsTrigger value="reviews">Reviews</TabsTrigger> : null}
                    <TabsTrigger value="claims">Damage claims</TabsTrigger>
                    {canSeeAccount ? <TabsTrigger value="account">Account</TabsTrigger> : null}
                    {canSeeActivity ? <TabsTrigger value="activity">Activity</TabsTrigger> : null}
                </TabsList>

                <TabsContent value="overview">
                    <AgencyOverviewPanel agency={record} timeZone={timeZone} />
                </TabsContent>

                {/*
                  Two blocks on one tab, and the order is the argument.

                  `AgencyKycPanel` is the verdict and the two reference strings —
                  which is all a reviewer had until 2026-09-14, and neither of
                  which identifies the *person* who will be holding a customer's
                  cash. The evidence goes under it, because that is what the
                  verdict is now supposed to rest on.

                  ⚠ The verdict dialog is rendered by the panel's `actions`, since
                  it needs the record the panel loaded — a dialog fetching its own
                  could build the form on a different snapshot from the documents
                  the operator just read.
                */}
                <TabsContent value="verification" className="space-y-6">
                    <AgencyKycPanel agency={record} timeZone={timeZone} />

                    <VerificationPanel
                        party="agency"
                        partyId={record.id}
                        timeZone={timeZone}
                        actions={(verification, reloadVerification) => (
                            <Can permission="agencies.verify">
                                {canVerifyAgency(record) ? (
                                    <>
                                        <Button size="sm" onClick={() => setReviewing(true)}>
                                            <BadgeCheck className="size-4" />
                                            Record a verdict
                                        </Button>
                                        <ReviewAgencyVerificationDialog
                                            agency={record}
                                            record={verification}
                                            open={reviewing}
                                            onOpenChange={setReviewing}
                                            onDone={() => {
                                                reconcile();
                                                reloadVerification();
                                            }}
                                            timeZone={timeZone}
                                        />
                                    </>
                                ) : null}
                            </Can>
                        )}
                    />
                </TabsContent>

                <TabsContent value="team">
                    <AgencyTeamTab record={record} timeZone={timeZone} onChanged={agency.reload} />
                </TabsContent>

                <TabsContent value="terms">
                    <AgencyPoliciesPanel agency={record} />
                </TabsContent>

                {/*
                  The switch above the amount, and the limit panel told about
                  it: `headroom` is computed from amounts only, so a restricted
                  agency can show plenty of it and still receive no COD shipment.
                */}
                <TabsContent value="cod" className="space-y-4">
                    {codRestriction !== undefined ? (
                        <CodRestrictionPanel
                            subject="agency"
                            subjectName={agencyDisplayName(record)}
                            restriction={codRestriction}
                            permission="agencies.cod.restrict"
                            timeZone={timeZone}
                            actions={{
                                read: () => getAgencyCodRestriction(record.id),
                                restrict: (body) => restrictAgencyCod(record.id, body),
                                lift: (body) => liftAgencyCodRestriction(record.id, body),
                            }}
                            onChanged={(report) => {
                                setCodWritten({ over: record, restriction: report.restriction });
                                // The Activity tab is keyed on this token; the
                                // roster re-reads with it, which costs nothing here.
                                setRosterToken((current) => current + 1);
                            }}
                        />
                    ) : null}

                    <AgencyCodLimitPanel
                        agency={record}
                        timeZone={timeZone}
                        codRestriction={codRestriction}
                    />
                </TabsContent>

                {canSeeRoster ? (
                    <TabsContent value="roster">
                        <AgencyRosterPanel
                            key={rosterToken}
                            agencyId={record.id}
                            timeZone={timeZone}
                        />
                    </TabsContent>
                ) : null}

                <TabsContent value="history">
                    <ContractHistoryPanel
                        side="agency"
                        ownerId={record.id}
                        timeZone={timeZone}
                    />
                </TabsContent>

                {canSeeReviews ? (
                    <TabsContent value="reviews">
                        <ReviewsPanel
                            scope={{ agencyId: record.id }}
                            timeZone={timeZone}
                            noun="this agency"
                        />
                    </TabsContent>
                ) : null}

                {/*
                  What this agency was charged for parcels damaged in its
                  delivery (2026-10-22). `agencies.read`, which this page already
                  requires — so Support sees it. Charging happens on the parcel.
                */}
                <TabsContent value="claims">
                    <AgencyClaimsPanel
                        scope={{ agencyId: record.id }}
                        timeZone={timeZone}
                        noun="this agency"
                        hide={['agency']}
                    />
                </TabsContent>

                {canSeeAccount ? (
                    <TabsContent value="account">
                        <AccountPanel
                            ownerType="agency"
                            ownerId={record.id}
                            timeZone={timeZone}
                        />
                    </TabsContent>
                ) : null}

                {canSeeActivity ? (
                    <TabsContent value="activity">
                        <AgencyActivityPanel
                            agencyId={record.id}
                            timeZone={timeZone}
                            reloadToken={rosterToken}
                        />
                    </TabsContent>
                ) : null}
            </Tabs>

            <DeactivateAgencyDialog
                agency={record}
                open={deactivating}
                onOpenChange={setDeactivating}
                onDone={(result) => reconcileCascade(result, 'deactivate')}
            />
            <ReactivateAgencyDialog
                agency={record}
                open={reactivating}
                onOpenChange={setReactivating}
                onDone={(result) => reconcileCascade(result, 'reactivate')}
            />
        </PageContainer>
    );
}

/**
 * The agency's Team tab, and the O-26 line beside it.
 *
 * ⚠ **The agency detail carries no owner account** (unlike the vendor's `account`), so whether
 * the owner is suspended — which locks out every staff session while the members still read
 * `active` — needs `GET /users/:userId` on the agency's `userId`. It is read only when there is
 * a team to label and the caller holds `users.read` (every tier today); otherwise, or if the
 * read fails, the panel gets `null` — *not known* — and shows no line, never "not suspended".
 * Radix unmounts an inactive tab, so the read is issued only when the tab is opened.
 */
function AgencyTeamTab({
    record,
    timeZone,
    onChanged,
}: {
    record: AgencyDetailRecord;
    timeZone: string;
    onChanged: () => void;
}) {
    const can = useCan();
    if (record.team && can('users.read')) {
        return <AgencyTeamWithOwner record={record} timeZone={timeZone} onChanged={onChanged} />;
    }
    return (
        <TeamPanel
            team={record.team}
            businessType="agency"
            businessName={agencyDisplayName(record)}
            ownerSuspended={null}
            timeZone={timeZone}
            onChanged={onChanged}
        />
    );
}

function AgencyTeamWithOwner({
    record,
    timeZone,
    onChanged,
}: {
    record: AgencyDetailRecord;
    timeZone: string;
    onChanged: () => void;
}) {
    const owner = useAsyncData(`/users/${record.userId}#agency-owner`, (signal) =>
        getUser(record.userId, { signal }),
    );
    return (
        <TeamPanel
            team={record.team}
            businessType="agency"
            businessName={agencyDisplayName(record)}
            ownerSuspended={owner.data ? owner.data.status === 'suspended' : null}
            timeZone={timeZone}
            onChanged={() => {
                onChanged();
                owner.reload();
            }}
        />
    );
}

function BackLink() {
    return (
        <Link
            to="/dashboard/agencies"
            className="text-muted-foreground inline-flex items-center gap-1.5 text-sm hover:underline"
        >
            <ArrowLeft className="size-4" />
            All agencies
        </Link>
    );
}

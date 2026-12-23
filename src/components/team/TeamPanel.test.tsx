/**
 * The `team` block on a vendor / agency detail (team accounts, items 1, 2, 4 and the O-26 line).
 *
 * Pinned here: the roster reads for everyone who reads the record; the verbs are ABSENT without
 * `users.team.manage` (Support); Reinstate appears only on an administrator's suspension; the
 * invited address is shown (O-23); "Owner suspended — staff locked out" appears exactly when
 * the owner's account is known to be suspended — while the members still read Active; and an
 * absent block reads "not reported", never "no staff".
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TeamPanel } from '@/components/team/TeamPanel';
import { adminFixture } from '@/test/fixtures';
import { errorResponse, renderWithProviders, stubFetch, successResponse, type FetchCall } from '@/test/utils';
import type { TeamBlock, TeamMember } from '@/types/team.types';

afterEach(() => {
    vi.restoreAllMocks();
});

const ACTIVE_ID = '6740aa00aa00aa00aa00aa01';
const ADMIN_SUSPENDED_ID = '6740aa00aa00aa00aa00aa02';
const OWNER_SUSPENDED_ID = '6740aa00aa00aa00aa00aa03';
const INVITED_ID = '6740aa00aa00aa00aa00aa04';

function member(overrides: Partial<TeamMember>): TeamMember {
    return {
        id: ACTIVE_ID,
        userId: '6740aa00aa00aa00aa00aa99',
        displayName: 'Ola Order',
        status: 'active',
        invitationLive: null,
        roles: ['Order handler'],
        scopeSummary: { all: false, locations: 2, includeUnlocated: true },
        joinedAt: '2026-11-01T08:00:00.000Z',
        invite: null,
        ...overrides,
    };
}

function teamFixture(overrides: Partial<TeamBlock> = {}): TeamBlock {
    return {
        seatsUsed: 4,
        pendingInvites: 1,
        seatLimit: 10,
        planCode: 'seller_growth',
        truncated: false,
        members: [
            member({}),
            member({
                id: ADMIN_SUSPENDED_ID,
                displayName: 'Sam Suspended',
                status: 'suspended',
                suspendedReason: 'admin',
                suspension: { at: '2026-12-01T09:00:00.000Z', bySource: 'admin', byName: 'Ada Admin' },
            }),
            member({
                id: OWNER_SUSPENDED_ID,
                displayName: 'Olu Owner-held',
                status: 'suspended',
                suspendedReason: 'owner',
                suspension: { at: '2026-12-02T09:00:00.000Z', bySource: 'platform', byName: 'The owner' },
            }),
            member({
                id: INVITED_ID,
                userId: null,
                displayName: null,
                status: 'invited',
                invitationLive: true,
                roles: ['Accountant'],
                scopeSummary: { all: true, locations: 0, includeUnlocated: false },
                joinedAt: null,
                invite: { channel: 'email', address: 'new.hire@example.com', expiresAt: '2026-12-29T08:00:00.000Z' },
            }),
        ],
        ...overrides,
    };
}

const ADMIN = ['vendors.read', 'users.team.manage'];
const SUPPORT = ['vendors.read'];

function renderPanel(options: {
    team?: TeamBlock | undefined;
    held?: string[];
    ownerSuspended?: boolean | null;
    businessType?: 'vendor' | 'agency';
    onChanged?: () => void;
} = {}) {
    // `in`, not a default: `team: undefined` must reach the panel as absent.
    const team = 'team' in options ? options.team : teamFixture();
    return renderWith({ ...options, team });
}

function renderWith({
    team,
    held = ADMIN,
    ownerSuspended = false as boolean | null,
    businessType = 'vendor' as 'vendor' | 'agency',
    onChanged = vi.fn(),
}: {
    team: TeamBlock | undefined;
    held?: string[];
    ownerSuspended?: boolean | null;
    businessType?: 'vendor' | 'agency';
    onChanged?: () => void;
}) {
    renderWithProviders(
        <TeamPanel
            team={team}
            businessType={businessType}
            businessName="Mama Ngozi Store"
            ownerSuspended={ownerSuspended}
            timeZone="Africa/Douala"
            onChanged={onChanged}
        />,
        {
            auth: { status: 'authenticated', admin: adminFixture({ timezone: 'Africa/Douala' }) },
            permissions: { status: 'ready', held: new Set(held) },
        },
    );
    return { onChanged };
}

function row(name: string) {
    return screen.getByText(name).closest('li')!;
}

describe('the roster', () => {
    it('shows seats against the limit, roles, locations and suspension reasons', () => {
        renderPanel();

        expect(screen.getByText('4 of 10 seats used')).toBeInTheDocument();
        expect(screen.getByText('seller_growth')).toBeInTheDocument();
        expect(within(row('Ola Order')).getByText('Order handler')).toBeInTheDocument();
        expect(within(row('Ola Order')).getByText(/2 locations \+ Online & services/)).toBeInTheDocument();
        expect(within(row('Sam Suspended')).getByText(/Suspended by an administrator \(Ada Admin\)/)).toBeInTheDocument();
        expect(within(row('Olu Owner-held')).getByText(/not an administrator’s to lift/)).toBeInTheDocument();
    });

    it('shows the invited address beside the channel and expiry (O-23)', () => {
        renderPanel();

        const invited = row('Invited person');
        expect(within(invited).getByText(/Invited by Email/)).toBeInTheDocument();
        expect(within(invited).getByText('new.hire@example.com')).toBeInTheDocument();
        expect(within(invited).getByText(/^Expires /)).toBeInTheDocument();
    });

    it('reads a null limit as no active plan, never as unlimited', () => {
        renderPanel({ team: teamFixture({ seatLimit: null, planCode: null }) });

        expect(screen.getByText('4 seats used · no active plan')).toBeInTheDocument();
        expect(screen.getByText(/No active plan/)).toBeInTheDocument();
    });

    it('calls an over-the-limit roster out', () => {
        renderPanel({ team: teamFixture({ seatsUsed: 5, seatLimit: 3 }) });

        expect(screen.getByText(/Over the plan’s staff limit/)).toBeInTheDocument();
    });

    it('says the team was not reported when the block is absent — not "no staff"', () => {
        renderPanel({ team: undefined, ownerSuspended: true });

        expect(screen.getByText(/did not report this shop’s team/)).toBeInTheDocument();
        expect(screen.queryByText(/Nobody works here/)).not.toBeInTheDocument();
        expect(screen.queryByTestId('team-owner-suspended')).not.toBeInTheDocument();
    });
});

describe('the verbs', () => {
    it('are absent for Support, who still sees the whole roster', () => {
        renderPanel({ held: SUPPORT });

        expect(screen.getByText('Ola Order')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /suspend|reinstate|remove/i })).not.toBeInTheDocument();
    });

    it('offer Reinstate only on an administrator’s suspension', () => {
        renderPanel();

        expect(within(row('Ola Order')).getByRole('button', { name: 'Suspend' })).toBeInTheDocument();
        expect(within(row('Ola Order')).queryByRole('button', { name: 'Reinstate' })).not.toBeInTheDocument();

        expect(within(row('Sam Suspended')).getByRole('button', { name: 'Reinstate' })).toBeInTheDocument();
        expect(within(row('Sam Suspended')).getByRole('button', { name: 'Remove' })).toBeInTheDocument();

        // An owner's suspension: removable, never liftable here.
        expect(within(row('Olu Owner-held')).queryByRole('button', { name: 'Reinstate' })).not.toBeInTheDocument();
        expect(within(row('Olu Owner-held')).getByRole('button', { name: 'Remove' })).toBeInTheDocument();

        // An invitation: nothing (the owner revokes those).
        expect(
            within(row('Invited person')).queryByRole('button', { name: /^(suspend|reinstate|remove)$/i }),
        ).not.toBeInTheDocument();
    });

    it('suspends with the reason, then re-reads', async () => {
        const calls = stubFetch((call: FetchCall) => {
            if (call.method === 'POST') return successResponse({ id: ACTIVE_ID, status: 'suspended' });
            throw new Error(`unexpected request: ${call.method} ${call.url}`);
        });
        const { onChanged } = renderPanel({ businessType: 'agency' });

        await userEvent.click(within(row('Ola Order')).getByRole('button', { name: 'Suspend' }));
        const dialog = await screen.findByRole('dialog');
        expect(within(dialog).getByText(/cut off the live map at once/)).toBeInTheDocument();
        expect(within(dialog).getByText(/business owner reads this/i)).toBeInTheDocument();
        await userEvent.type(within(dialog).getByRole('textbox'), 'Shared customer addresses');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Suspend' }));

        await waitFor(() => expect(onChanged).toHaveBeenCalled());
        expect(new URL(calls[0].url).pathname).toBe(`/api/v1/team-members/${ACTIVE_ID}/suspend`);
        expect(JSON.parse(calls[0].body ?? '{}')).toEqual({ reason: 'Shared customer addresses' });
    });

    it('stays open on a seat-limit refusal, with the figures, and sends nothing more', async () => {
        const calls = stubFetch(() =>
            errorResponse(409, 'PLATFORM_OPERATION_REJECTED', {
                category: 'conflict',
                details: { platformCode: 'TEAM_SEAT_LIMIT_REACHED', limit: 3, used: 3 },
            }),
        );
        const { onChanged } = renderPanel();

        await userEvent.click(within(row('Sam Suspended')).getByRole('button', { name: 'Reinstate' }));
        const dialog = await screen.findByRole('dialog');
        await userEvent.type(within(dialog).getByRole('textbox'), 'Cleared after review');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Reinstate' }));

        expect(await within(dialog).findByText(/3 of 3 seats are used/)).toBeInTheDocument();
        expect(within(dialog).getByRole('button', { name: 'Reinstate' })).toBeDisabled();
        expect(calls).toHaveLength(1);
        expect(onChanged).not.toHaveBeenCalled();
    });

    it('closes and re-reads on a status conflict', async () => {
        stubFetch(() =>
            errorResponse(409, 'PLATFORM_OPERATION_REJECTED', {
                category: 'conflict',
                details: { platformCode: 'TEAM_MEMBER_STATUS_CONFLICT', status: 'active' },
            }),
        );
        const { onChanged } = renderPanel();

        await userEvent.click(within(row('Sam Suspended')).getByRole('button', { name: 'Reinstate' }));
        const dialog = await screen.findByRole('dialog');
        await userEvent.type(within(dialog).getByRole('textbox'), 'Cleared after review');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Reinstate' }));

        await waitFor(() => expect(onChanged).toHaveBeenCalled());
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});

describe('O-26 — the owner suspended', () => {
    it('says the staff are locked out, beside the team, while members still read Active', () => {
        renderPanel({ ownerSuspended: true });

        expect(screen.getByTestId('team-owner-suspended')).toHaveTextContent(
            'Owner suspended — staff locked out',
        );
        expect(screen.getByText(/every staff session of this shop is refused/)).toBeInTheDocument();
        expect(within(row('Ola Order')).getByText('Active')).toBeInTheDocument();
    });

    it('says nothing when the owner is active', () => {
        renderPanel({ ownerSuspended: false });
        expect(screen.queryByTestId('team-owner-suspended')).not.toBeInTheDocument();
    });

    it('says nothing when the owner’s state is not known — never "not suspended"', () => {
        renderPanel({ ownerSuspended: null });
        expect(screen.queryByTestId('team-owner-suspended')).not.toBeInTheDocument();
        expect(screen.queryByText(/refused/)).not.toBeInTheDocument();
    });
});

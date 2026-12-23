/**
 * The Team tab on the vendor and agency pages — what only the PAGES decide.
 *
 * `TeamPanel.test.tsx` pins the panel. These pin where the owner's state comes from for the
 * O-26 line: the vendor detail's own `account.status`, and — because the agency detail carries
 * no owner account — a `GET /users/:userId` that is issued only for a caller holding
 * `users.read`. And that a link carrying `{ tab: 'team' }` in router state opens the tab.
 */

import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';

import { TeamTabLink } from '@/components/team/TeamPanel';
import { AgencyDetail } from '@/pages/agencies/AgencyDetail';
import { UserDetail } from '@/pages/users/UserDetail';
import { VendorDetail } from '@/pages/vendors/VendorDetail';
import { agencyDetailFixture } from '@/test/agency-fixtures';
import { adminFixture, suspendedUserFixture, userDetailFixture, vendorDetailFixture } from '@/test/fixtures';
import { renderWithProviders, stubFetch, successResponse, type FetchCall } from '@/test/utils';
import type { TeamBlock } from '@/types/team.types';

afterEach(() => {
    vi.restoreAllMocks();
});

const VENDOR_ID = '6650aa11bb22cc33dd44ee55';
const AGENCY_ID = '6650bb22cc33dd44ee55ff66';
const AGENCY_OWNER_ID = '665f1c2a9b3e4a91c7d2e5f1';
const LOCKED = 'Owner suspended — staff locked out';

const TEAM: TeamBlock = {
    seatsUsed: 1,
    pendingInvites: 0,
    seatLimit: 3,
    planCode: 'agency_starter',
    truncated: false,
    members: [
        {
            id: '6740aa00aa00aa00aa00aa10',
            userId: '6740aa00aa00aa00aa00aa12',
            displayName: 'Dede Dispatcher',
            status: 'active',
            invitationLive: null,
            roles: ['Dispatcher'],
            scopeSummary: { all: true, locations: 0, includeUnlocated: false },
            joinedAt: '2026-11-20T09:00:00.000Z',
            invite: null,
        },
    ],
};

function renderAt(path: string, routes: ReactNode, held: string[]) {
    renderWithProviders(<Routes>{routes}</Routes>, {
        route: path,
        auth: { status: 'authenticated', admin: adminFixture({ timezone: 'Africa/Douala' }) },
        permissions: { status: 'ready', held: new Set(held) },
    });
}

describe('the vendor page', () => {
    function stubVendor(accountStatus: 'active' | 'suspended') {
        const base = vendorDetailFixture();
        return stubFetch((call: FetchCall) => {
            if (call.method === 'GET' && new URL(call.url).pathname === `/api/v1/vendors/${VENDOR_ID}`) {
                return successResponse({ ...base, account: { ...base.account!, status: accountStatus }, team: TEAM });
            }
            throw new Error(`unexpected request: ${call.method} ${call.url}`);
        });
    }

    it('reads the owner from its own account — locked out when it is suspended', async () => {
        stubVendor('suspended');
        renderAt(
            `/dashboard/vendors/${VENDOR_ID}`,
            <Route path="/dashboard/vendors/:vendorId" element={<VendorDetail />} />,
            ['vendors.read'],
        );

        await userEvent.click(await screen.findByRole('tab', { name: 'Team' }));
        expect(await screen.findByText(LOCKED)).toBeInTheDocument();
        expect(screen.getByText('Dede Dispatcher')).toBeInTheDocument();
    });

    it('says nothing while the owner is active', async () => {
        stubVendor('active');
        renderAt(
            `/dashboard/vendors/${VENDOR_ID}`,
            <Route path="/dashboard/vendors/:vendorId" element={<VendorDetail />} />,
            ['vendors.read'],
        );

        await userEvent.click(await screen.findByRole('tab', { name: 'Team' }));
        await screen.findByText('Dede Dispatcher');
        expect(screen.queryByText(LOCKED)).not.toBeInTheDocument();
    });

    it('opens on the Team tab when a link hands it over in router state', async () => {
        stubVendor('active');
        renderAt(
            '/start',
            <>
                <Route path="/start" element={<TeamTabLink to={`/dashboard/vendors/${VENDOR_ID}`}>Open the team</TeamTabLink>} />
                <Route path="/dashboard/vendors/:vendorId" element={<VendorDetail />} />
            </>,
            ['vendors.read'],
        );

        await userEvent.click(screen.getByRole('link', { name: 'Open the team' }));
        expect(await screen.findByRole('tab', { name: 'Team', selected: true })).toBeInTheDocument();
        expect(await screen.findByText('Dede Dispatcher')).toBeInTheDocument();
    });
});

describe('the agency page', () => {
    function stubAgency(ownerStatus: 'active' | 'suspended') {
        return stubFetch((call: FetchCall) => {
            const path = new URL(call.url).pathname;
            if (call.method === 'GET' && path === `/api/v1/agencies/${AGENCY_ID}`) {
                return successResponse({ ...agencyDetailFixture(), team: TEAM });
            }
            if (call.method === 'GET' && path === `/api/v1/users/${AGENCY_OWNER_ID}`) {
                return successResponse(
                    ownerStatus === 'suspended'
                        ? { ...userDetailFixture(), ...suspendedUserFixture({ id: AGENCY_OWNER_ID }) }
                        : userDetailFixture({ id: AGENCY_OWNER_ID }),
                );
            }
            throw new Error(`unexpected request: ${call.method} ${call.url}`);
        });
    }

    const route = <Route path="/dashboard/agencies/:agencyId" element={<AgencyDetail />} />;

    it('reads the owner’s account to say the staff are locked out', async () => {
        const calls = stubAgency('suspended');
        renderAt(`/dashboard/agencies/${AGENCY_ID}`, route, ['agencies.read', 'users.read']);

        await userEvent.click(await screen.findByRole('tab', { name: 'Team' }));
        expect(await screen.findByText(LOCKED)).toBeInTheDocument();
        expect(screen.getByText(/staff are off the live map/)).toBeInTheDocument();
        expect(calls.some((call) => call.url.includes(`/users/${AGENCY_OWNER_ID}`))).toBe(true);
    });

    it('does not read the owner until the Team tab is opened', async () => {
        const calls = stubAgency('suspended');
        renderAt(`/dashboard/agencies/${AGENCY_ID}`, route, ['agencies.read', 'users.read']);

        await screen.findByRole('tab', { name: 'Team' });
        expect(calls.some((call) => call.url.includes('/users/'))).toBe(false);
    });

    it('without users.read, asks nothing and claims nothing', async () => {
        const calls = stubAgency('suspended');
        renderAt(`/dashboard/agencies/${AGENCY_ID}`, route, ['agencies.read']);

        await userEvent.click(await screen.findByRole('tab', { name: 'Team' }));
        await screen.findByText('Dede Dispatcher');
        expect(screen.queryByText(LOCKED)).not.toBeInTheDocument();
        expect(calls.some((call) => call.url.includes('/users/'))).toBe(false);
    });
});

describe('the user page — teamMemberships', () => {
    const USER_ID = '665f1c2a9b3e4a91c7d2e5f0';
    const SHOP_ID = '6740aa00aa00aa00aa00aa11';
    const MEMBER_ID = '6740aa00aa00aa00aa00aa10';

    function stubUser(memberships: unknown) {
        return stubFetch((call: FetchCall) => {
            if (call.method === 'POST') return successResponse({ id: MEMBER_ID, status: 'suspended' });
            if (call.url.includes('/closure-requests')) return successResponse([]);
            if (call.url.includes(`/users/${USER_ID}`)) {
                return successResponse({ ...userDetailFixture(), teamMemberships: memberships });
            }
            throw new Error(`unexpected request: ${call.method} ${call.url}`);
        });
    }

    const route = <Route path="/dashboard/users/:userId" element={<UserDetail />} />;
    const seat = {
        memberId: MEMBER_ID,
        businessType: 'vendor',
        businessId: SHOP_ID,
        businessName: 'Mama Ngozi Store',
        status: 'active',
        roles: ['Order handler'],
        joinedAt: '2026-11-20T09:00:00.000Z',
    };

    it('lists the businesses the person works in, linked, with the verbs for tiers 1–2', async () => {
        const calls = stubUser([seat]);
        renderAt(`/dashboard/users/${USER_ID}`, route, ['users.read', 'users.team.manage']);

        expect(await screen.findByText('Works as staff')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Mama Ngozi Store' })).toHaveAttribute(
            'href',
            `/dashboard/vendors/${SHOP_ID}`,
        );

        await userEvent.click(screen.getByRole('button', { name: 'Suspend' }));
        const dialog = await screen.findByRole('dialog');
        await userEvent.type(within(dialog).getByRole('textbox'), 'Shared customer addresses');
        await userEvent.click(within(dialog).getByRole('button', { name: 'Suspend' }));

        // Re-read afterwards: the detail is fetched a second time.
        await waitFor(() =>
            expect(
                calls.filter((call) => call.method === 'GET' && call.url.endsWith(`/users/${USER_ID}`)),
            ).toHaveLength(2),
        );
        const post = calls.find((call) => call.method === 'POST')!;
        expect(new URL(post.url).pathname).toBe(`/api/v1/team-members/${MEMBER_ID}/suspend`);
    });

    it('shows Support the seat with no button', async () => {
        stubUser([{ ...seat, status: 'suspended', suspendedReason: 'admin' }]);
        renderAt(`/dashboard/users/${USER_ID}`, route, ['users.read']);

        expect(await screen.findByText('Works as staff')).toBeInTheDocument();
        expect(screen.getByText(/suspended by an administrator/)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /^(suspend|reinstate|remove)$/i })).not.toBeInTheDocument();
    });

    it('renders nothing for the usual empty array', async () => {
        stubUser([]);
        renderAt(`/dashboard/users/${USER_ID}`, route, ['users.read']);

        await screen.findByRole('heading', { level: 1 });
        expect(screen.queryByText('Works as staff')).not.toBeInTheDocument();
    });
});

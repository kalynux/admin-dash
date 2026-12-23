import { describe, expect, it } from 'vitest';

import {
    canReinstateTeamMember,
    canRemoveTeamMember,
    canSuspendTeamMember,
    hasTeamMemberVerb,
    initialTabFromState,
    teamBusinessPath,
    teamScopeLabel,
    teamSeatsState,
    teamSuspendedReasonLabel,
} from '@/types/team.types';

/**
 * The three verbs' rules (`users.md` § Team members) and the seat reading (`vendors.md` § The
 * `team` block). Each is a rule a reasonable reading gets backwards, and none fails visibly at
 * runtime until an administrator is walked into a `409`.
 */
describe('which verb a seat offers', () => {
    it('suspends only an active member', () => {
        expect(canSuspendTeamMember({ status: 'active' })).toBe(true);
        expect(canSuspendTeamMember({ status: 'suspended', suspendedReason: 'admin' })).toBe(false);
        expect(canSuspendTeamMember({ status: 'invited' })).toBe(false);
    });

    it('reinstates ONLY an administrator’s suspension', () => {
        expect(canReinstateTeamMember({ status: 'suspended', suspendedReason: 'admin' })).toBe(true);
        // The owner's to lift, and the plan's to return — both are 409s.
        expect(canReinstateTeamMember({ status: 'suspended', suspendedReason: 'owner' })).toBe(false);
        expect(canReinstateTeamMember({ status: 'suspended', suspendedReason: 'plan_quota' })).toBe(false);
        // Not recorded is not "admin".
        expect(canReinstateTeamMember({ status: 'suspended', suspendedReason: null })).toBe(false);
        expect(canReinstateTeamMember({ status: 'suspended' })).toBe(false);
        expect(canReinstateTeamMember({ status: 'active' })).toBe(false);
    });

    it('removes an active or suspended member, never an invitation', () => {
        expect(canRemoveTeamMember({ status: 'active' })).toBe(true);
        expect(canRemoveTeamMember({ status: 'suspended', suspendedReason: 'owner' })).toBe(true);
        expect(canRemoveTeamMember({ status: 'invited' })).toBe(false);
        expect(canRemoveTeamMember({ status: 'removed' })).toBe(false);
    });

    it('offers nothing on an invitation or an unknown status', () => {
        expect(hasTeamMemberVerb({ status: 'invited' })).toBe(false);
        expect(hasTeamMemberVerb({ status: 'something_new' })).toBe(false);
    });
});

describe('the seat count against the limit', () => {
    it('reads null as NO ACTIVE PLAN, never as unlimited', () => {
        expect(teamSeatsState({ seatsUsed: 4, seatLimit: null })).toBe('no_plan');
    });

    it('reads 0 as no staff allowed', () => {
        expect(teamSeatsState({ seatsUsed: 0, seatLimit: 0 })).toBe('no_staff_allowed');
    });

    it('keeps over-the-limit a real state (after a downgrade)', () => {
        expect(teamSeatsState({ seatsUsed: 5, seatLimit: 3 })).toBe('over_limit');
        expect(teamSeatsState({ seatsUsed: 1, seatLimit: 0 })).toBe('over_limit');
        expect(teamSeatsState({ seatsUsed: 3, seatLimit: 3 })).toBe('within_limit');
    });
});

describe('words', () => {
    it('summarises a location scope', () => {
        expect(teamScopeLabel({ all: true, locations: 0, includeUnlocated: false })).toBe('All locations');
        expect(teamScopeLabel({ all: false, locations: 2, includeUnlocated: true })).toBe(
            '2 locations + Online & services',
        );
        expect(teamScopeLabel({ all: false, locations: 1, includeUnlocated: false })).toBe('1 location');
        expect(teamScopeLabel({ all: false, locations: 0, includeUnlocated: false })).toBe('No location');
    });

    it('prints an unknown suspended reason raw, and a missing one as not recorded', () => {
        expect(teamSuspendedReasonLabel('admin')).toBe('by an administrator');
        expect(teamSuspendedReasonLabel('fraud_hold')).toBe('fraud_hold');
        expect(teamSuspendedReasonLabel(null)).toBe('reason not recorded');
    });
});

describe('navigation', () => {
    it('links a membership to its business, and an unknown type nowhere', () => {
        expect(teamBusinessPath({ businessType: 'vendor', businessId: 'v1' })).toBe('/dashboard/vendors/v1');
        expect(teamBusinessPath({ businessType: 'agency', businessId: 'a1' })).toBe('/dashboard/agencies/a1');
        expect(teamBusinessPath({ businessType: 'provider', businessId: 'p1' })).toBeNull();
    });

    it('reads a handed-over tab from router state, defensively', () => {
        expect(initialTabFromState({ tab: 'team' }, ['team'])).toBe('team');
        expect(initialTabFromState({ tab: 'account' }, ['team'])).toBeNull();
        expect(initialTabFromState(null, ['team'])).toBeNull();
        expect(initialTabFromState('team', ['team'])).toBeNull();
    });
});

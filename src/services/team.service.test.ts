import { describe, expect, it } from 'vitest';

import {
    PLATFORM_CODE_TEAM_MEMBER_STATUS_CONFLICT,
    reinstateTeamMember,
    removeTeamMember,
    suspendTeamMember,
} from '@/services/team.service';
import { errorResponse, stubFetch, successResponse } from '@/test/utils';
import { ApiError } from '@/types/api.types';

/**
 * `/team-members/:memberId/{suspend,reinstate,remove}` — the verb is the ROUTE, and the body is
 * `{ reason }` alone (strict on wi-admin's side, so any other key is a `400`).
 */
const MEMBER = '6740aa00aa00aa00aa00aa10';
const pathOf = (url: string) => new URL(url).pathname;

describe('the three verbs', () => {
    it.each([
        ['suspend', suspendTeamMember],
        ['reinstate', reinstateTeamMember],
        ['remove', removeTeamMember],
    ] as const)('%s posts the trimmed reason and nothing else', async (verb, call) => {
        const calls = stubFetch(() => successResponse({ id: MEMBER, status: 'active' }));

        await call(MEMBER, { reason: '  Shared delivery addresses outside the team  ' });

        expect(calls).toHaveLength(1);
        expect(calls[0].method).toBe('POST');
        expect(pathOf(calls[0].url)).toBe(`/api/v1/team-members/${MEMBER}/${verb}`);
        expect(JSON.parse(calls[0].body ?? 'null')).toEqual({
            reason: 'Shared delivery addresses outside the team',
        });
    });

    it('surfaces jovi-mall’s refusal as details.platformCode', async () => {
        stubFetch(() =>
            errorResponse(409, 'PLATFORM_OPERATION_REJECTED', {
                category: 'conflict',
                details: { platformCode: 'TEAM_MEMBER_STATUS_CONFLICT', status: 'suspended', suspendedReason: 'owner' },
            }),
        );

        const error = await reinstateTeamMember(MEMBER, { reason: 'Back to work' }).catch((e: unknown) => e);

        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).code).toBe('PLATFORM_OPERATION_REJECTED');
        expect((error as ApiError).platformCode).toBe(PLATFORM_CODE_TEAM_MEMBER_STATUS_CONFLICT);
    });
});

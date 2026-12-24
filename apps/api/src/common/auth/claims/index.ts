import { z } from 'zod';
import { permissionSchema, type RoleRef } from '@lumo/shared';
import type { AuthPrincipal, ResolvedPrincipal } from '../../types/index.js';

const roleRefSchema = z.object({
	key: z.string().min(1),
	name: z.string().min(1),
});

/**
 * What an access token carries. The grant travels with the token so a request costs no query to
 * be authorized; the price is that a grant change reaches the user on their next token, which is
 * what `ACCESS_TOKEN_TTL` bounds.
 */
export const accessClaimsSchema = z.object({
	sub: z.uuid(),
	wid: z.uuid(),
	mid: z.uuid(),
	sid: z.uuid(),
	email: z.email(),
	roles: z.array(roleRefSchema),
	perms: z.array(permissionSchema),
});

export type AccessClaims = z.infer<typeof accessClaimsSchema>;

export const claimsOf = ({
	principal,
	sessionId,
}: {
	principal: ResolvedPrincipal;
	sessionId: string;
}): AccessClaims => ({
	sub: principal.id,
	wid: principal.workspaceId,
	mid: principal.membershipId,
	sid: sessionId,
	email: principal.email,
	roles: principal.roles.map(({ key, name }): RoleRef => ({ key, name })),
	perms: principal.permissions,
});

export const principalOf = ({ claims }: { claims: AccessClaims }): AuthPrincipal => ({
	id: claims.sub,
	email: claims.email,
	workspaceId: claims.wid,
	membershipId: claims.mid,
	sessionId: claims.sid,
	roles: [...claims.roles],
	permissions: [...claims.perms],
});

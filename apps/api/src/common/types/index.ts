import type { NodeRequest } from '@nestjs/platform-node';
import type { Permission, RoleRef } from '@lumo/shared';

/** The grant a request is authorized by, and nothing else: it is rebuilt from the access token
 * rather than read from the database, so it holds only the fields a guard reads and the audit
 * trail writes. */
export type AuthPrincipal = {
	id: string;
	email: string;
	workspaceId: string;
	membershipId: string;
	sessionId: string;
	roles: RoleRef[];
	permissions: Permission[];
};

/** The database's answer for one principal: the grant an access token will carry, plus the profile
 * fields a session payload shows. Resolved once, where a token is minted or a session is read. */
export type ResolvedPrincipal = Omit<AuthPrincipal, 'sessionId'> & {
	username: string;
	avatar: string | null;
	createdAt: Date;
	lastActiveAt: Date | null;
};

export type AuthenticatedRequest = NodeRequest & { principal?: AuthPrincipal };

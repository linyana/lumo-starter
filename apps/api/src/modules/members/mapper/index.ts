import type { Member as WireMember, RoleRef } from '@lumo/shared';

export const memberWireFields = ['id', 'email', 'username', 'createdAt'] as const;

export type MemberWireRow = {
	id: string;
	email: string;
	username: string;
	createdAt: Date;
};

export const toWireMember = ({
	row,
	roles,
}: {
	row: MemberWireRow;
	roles: readonly RoleRef[];
}): WireMember => ({
	id: row.id,
	email: row.email,
	username: row.username,
	roles: [...roles],
	createdAt: row.createdAt.toISOString(),
});

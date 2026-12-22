import {
	DEFAULT_USER_AVATAR_STYLE,
	defaultAvatarDescriptor,
	parseAvatarDescriptor,
	USER_AVATAR_STYLES,
	type Member as WireMember,
	type RoleRef,
} from '@lumo/shared';

export const memberWireFields = [
	'id',
	'email',
	'username',
	'avatar',
	'createdAt',
	'lastActiveAt',
] as const;

export type MemberWireRow = {
	id: string;
	email: string;
	username: string;
	avatar: string | null;
	createdAt: Date;
	lastActiveAt: Date | null;
};

const avatarOf = (row: MemberWireRow): string => {
	const parsed = row.avatar === null ? null : parseAvatarDescriptor(row.avatar);
	const valid = parsed !== null && (USER_AVATAR_STYLES as readonly string[]).includes(parsed.style);

	return valid
		? row.avatar!
		: defaultAvatarDescriptor({
				key: `member:${row.username}`,
				style: DEFAULT_USER_AVATAR_STYLE,
				styles: USER_AVATAR_STYLES,
			});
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
	avatar: avatarOf(row),
	roles: [...roles],
	createdAt: row.createdAt.toISOString(),
	lastActiveAt: row.lastActiveAt === null ? null : row.lastActiveAt.toISOString(),
});

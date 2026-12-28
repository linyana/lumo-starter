import {
	DEFAULT_USER_AVATAR_STYLE,
	defaultAvatarDescriptor,
	parseAvatarDescriptor,
	USER_AVATAR_STYLES,
	type Member as WireMember,
	type RoleRef,
} from '@lumo/shared';
import type { ResultType } from '@prisma/orm-postgres/components/runtime';
import type { Db } from '../../../common/db/db.service.js';
import type { Plain } from '../../../common/db/plain/index.js';

export const memberRow = (user: Pick<Db['orm']['public']['User'], 'select'>) =>
	user.select('id', 'email', 'username', 'avatar', 'createdAt', 'lastActiveAt');

export type MemberRow = Plain<ResultType<ReturnType<typeof memberRow>>>;

const avatarOf = (row: MemberRow): string => {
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
	row: MemberRow;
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

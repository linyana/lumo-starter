import type { Member } from '@lumo/shared';

/** Written first, so a stream that fails still knows it promised columns. */
export const MEMBER_CSV_HEADER = 'username,email,roles\n';

const cell = (value: string): string =>
	/["\n,]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

export const memberCsvLine = (member: Member): string =>
	[member.username, member.email, member.roles.map((role) => role.key).join(' ')]
		.map(cell)
		.join(',') + '\n';

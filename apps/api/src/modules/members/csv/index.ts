import type { Member } from '@lumo/shared';

const HEADER = ['username', 'email', 'roles'];

const cell = (value: string): string =>
	/["\n,]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

export const membersToCsv = (members: readonly Member[]): string =>
	[
		HEADER.join(','),
		...members.map((member) =>
			[member.username, member.email, member.roles.map((role) => role.key).join(' ')]
				.map(cell)
				.join(','),
		),
	].join('\n') + '\n';

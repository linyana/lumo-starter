import { AUDIT_ACTION_META, type AuditAction, type AuditEvent } from '@lumo/shared';
import { auditApi } from '@/api';
import { Badge, Card, List } from '@/components';
import { useQuery } from '@/hooks';
import type { Color } from '@/lib/control';

const COLOR: Record<AuditAction, Color> = {
	'member.added': 'success',
	'member.roles_changed': 'info',
	'member.removed': 'destructive',
	'role.created': 'success',
	'role.updated': 'info',
	'role.deleted': 'destructive',
};

type Snapshot = { user?: string; roles?: string[]; name?: string; permissions?: string[] };

const snapshotOf = (value: unknown): Snapshot | null =>
	typeof value === 'object' && value !== null ? (value as Snapshot) : null;

const summaryOf = (event: AuditEvent): string => {
	const before = snapshotOf(event.before);
	const after = snapshotOf(event.after);

	if (after?.roles !== undefined || before?.roles !== undefined) {
		const from = before?.roles?.join(', ') ?? '—';
		const to = after?.roles?.join(', ') ?? '—';
		return `${from} → ${to}`;
	}

	if (after?.permissions !== undefined)
		return after.permissions.length === 0 ? 'no permissions' : after.permissions.join(', ');

	if (before?.permissions !== undefined)
		return before.permissions.length === 0 ? 'no permissions' : before.permissions.join(', ');

	return after?.name ?? before?.name ?? '';
};

const subjectOf = (event: AuditEvent): string => {
	const snapshot = snapshotOf(event.after) ?? snapshotOf(event.before);
	return snapshot?.user ?? `${event.targetType} ${event.targetId.slice(0, 8)}`;
};

export const AuditPage = () => {
	const list = useQuery({ fetcher: auditApi.list });

	return (
		<div className="space-y-3">
			<div>
				<h1 className="text-xl font-semibold">Audit log</h1>
				<p className="text-sm text-muted-foreground">
					Every privilege change in this workspace. Rows are appended and never edited.
				</p>
			</div>

			<Card className="py-0" classNames={{ content: 'px-0' }}>
				<List
					list={list}
					rowKey={(event) => event.id}
					empty={<p>Nothing has changed yet.</p>}
					pagination={{ items: 'event' }}
					itemRender={({ item }) => (
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
							<Badge variant="soft" color={COLOR[item.action]}>
								{AUDIT_ACTION_META[item.action]}
							</Badge>
							<span className="font-medium">{item.actorEmail ?? 'system'}</span>
							<span className="text-muted-foreground">{subjectOf(item)}</span>
							<span className="font-mono text-xs">{summaryOf(item)}</span>
							<span className="ms-auto font-mono text-xs text-muted-foreground">
								{new Date(item.createdAt).toLocaleString()}
							</span>
						</div>
					)}
				/>
			</Card>
		</div>
	);
};

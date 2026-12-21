import {
	SESSION_STATUSES,
	SESSION_STATUS_META,
	isActiveSessionStatus,
	type ListSessionsQuery,
	type LoginSession,
	type Member,
	type SessionStatus,
} from '@lumo/shared';
import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { sessionsApi } from '@/api';
import {
	AlertDialog,
	Badge,
	Dialog,
	Field,
	Form,
	Select,
	Table,
	Tooltip,
	type TableColumn,
} from '@/components';
import { useHttp, useQuery, type SortKeyOf } from '@/hooks';
import type { Color } from '@/lib/control';
import { describeUserAgent, formatDateTime, formatRelativeTime } from '@/lib';

type SessionSortKey = SortKeyOf<ListSessionsQuery>;

type IPropsType = {
	member: Member;
	closePanel: () => void;
	reload: () => void;
};

const STATUS_COLOR: Record<SessionStatus, Color> = {
	online: 'success',
	idle: 'warning',
	ended: 'neutral',
	revoked: 'destructive',
	expired: 'neutral',
};

const STATUS_OPTIONS = SESSION_STATUSES.map((status) => ({
	value: status,
	label: SESSION_STATUS_META[status],
}));

const StatusBadge = ({ status }: { status: SessionStatus }) => (
	<Badge variant="soft" color={STATUS_COLOR[status]}>
		{status === 'online' && (
			<span aria-hidden className="size-1.5 motion-safe:animate-pulse rounded-full bg-current" />
		)}
		{SESSION_STATUS_META[status]}
	</Badge>
);

const RevokeDialog = ({
	session,
	closePanel,
	reload,
}: {
	session: LoginSession;
	closePanel: () => void;
	reload: () => void;
}) => {
	const [open, setOpen] = useState(true);

	const { fetchData, loading } = useHttp({
		endpoint: async () => sessionsApi.revoke(session.id),
		loadingMessage: `Signing out ${session.username}…`,
		successMessage: `${session.username} signed out`,
		onSuccess: () => {
			setOpen(false);
			reload();
		},
	});

	return (
		<AlertDialog
			open={open}
			onOpenChange={setOpen}
			onClosed={closePanel}
			confirmCloses={false}
			pending={loading}
			title={`Sign out ${session.username}?`}
			description={`Signed in ${formatDateTime(session.loginAt)} from ${describeUserAgent({ userAgent: session.userAgent })}. This ends the session now and they will need to sign in again.`}
			confirmLabel="Sign out"
			destructive
			onConfirm={() => {
				void fetchData();
			}}
		/>
	);
};

export const MemberSessions = ({ member, closePanel, reload }: IPropsType) => {
	const [open, setOpen] = useState(true);
	const [revoking, setRevoking] = useState<LoginSession | null>(null);

	const list = useQuery({
		fetcher: (query: ListSessionsQuery) => sessionsApi.list({ ...query, userId: member.id }),
		sync: false,
	});

	const refresh = () => {
		list.reload();
		reload();
	};

	const columns: TableColumn<LoginSession, SessionSortKey>[] = [
		{
			key: 'status',
			header: 'Status',
			cell: (row) => <StatusBadge status={row.status} />,
		},
		{
			key: 'loginAt',
			header: 'Signed in',
			sortKey: 'loginAt',
			cell: (row) => <span className="tabular-nums">{formatDateTime(row.loginAt)}</span>,
		},
		{
			key: 'lastActiveAt',
			header: 'Last active',
			sortKey: 'lastActiveAt',
			cell: (row) => (
				<Tooltip content={formatDateTime(row.lastActiveAt)}>
					<span className="text-muted-foreground">
						{row.status === 'online'
							? 'Active now'
							: formatRelativeTime({ value: row.lastActiveAt })}
					</span>
				</Tooltip>
			),
		},
		{
			key: 'device',
			header: 'Device',
			cell: (row) => (
				<div className="flex items-center gap-2">
					<Tooltip
						content={row.userAgent ?? 'No user agent recorded'}
						disabled={row.userAgent === null}
					>
						<span>{describeUserAgent({ userAgent: row.userAgent })}</span>
					</Tooltip>
					{row.current && <Badge variant="secondary">This session</Badge>}
				</div>
			),
		},
		{
			key: 'ipAddress',
			header: 'IP address',
			cell: (row) => (
				<span className="font-mono text-xs text-muted-foreground">{row.ipAddress ?? '—'}</span>
			),
		},
	];

	return (
		<>
			<Dialog
				open={open}
				onOpenChange={setOpen}
				onClosed={closePanel}
				title={`${member.username} · Login records`}
				description={member.email}
				className="w-[52rem] max-w-[calc(100dvw-2rem)]"
			>
				<Form
					form={list.form}
					initial={list.opened}
					onChange={list.write}
					settle={300}
					className="flex-row flex-wrap items-center gap-2"
				>
					<Field name="status" className="w-44">
						<Select<SessionStatus>
							ariaLabel="Status"
							options={STATUS_OPTIONS}
							placeholder="Any status"
							clearable
						/>
					</Field>
				</Form>

				<Table
					columns={columns}
					list={list}
					pagination={{ items: 'sign-in' }}
					rowLabel={(item) => item.username}
					rowActions={(item) =>
						item.current || !isActiveSessionStatus(item.status)
							? []
							: [
									{
										label: 'Sign out',
										icon: <LogOut />,
										destructive: true,
										access: { permission: 'session:revoke' },
										onClick: () => setRevoking(item),
									},
								]
					}
				/>
			</Dialog>

			{revoking !== null && (
				<RevokeDialog session={revoking} closePanel={() => setRevoking(null)} reload={refresh} />
			)}
		</>
	);
};

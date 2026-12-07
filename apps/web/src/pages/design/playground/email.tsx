import { Archive, ArrowLeft, FileText, Inbox, Mail, Plus, Reply, Search, Star } from 'lucide-react';
import { useState } from 'react';
import { Avatar, Button, Card, Dialog, Field, Input, Nav, Textarea } from '@/components';
import { cn } from '@/lib/utils';

type Draft = { to: string; subject: string; body: string };
type Message = Draft & {
	id: string;
	from: string;
	address: string;
	date: string;
	unread: boolean;
	starred?: boolean;
	archived?: boolean;
};

const folders = [
	{ key: 'inbox', label: 'Inbox', icon: <Inbox /> },
	{ key: 'starred', label: 'Starred', icon: <Star /> },
	{ key: 'drafts', label: 'Drafts', icon: <FileText /> },
	{ key: 'archive', label: 'Archive', icon: <Archive /> },
] as const;
type Folder = (typeof folders)[number]['key'];

const emptyDraft: Draft = { to: '', subject: '', body: '' };
const me = 'design@studio.example';
const initialMessages: Message[] = [
	{
		id: 'review',
		from: 'Ada Chen',
		address: 'ada@studio.example',
		to: me,
		subject: 'Member directory is ready for review',
		date: '10:44 AM',
		unread: false,
		body: 'Hi team,\n\nThe new member directory is ready for a pass. Please try searching for a teammate, filtering by role, and editing a member from the row menu.\n\nIf anything feels unclear, reply with the step where you got stuck so we can fix it before handoff.\n\nThanks,\nAda',
	},
	{
		id: 'handoff',
		from: 'Mori Tanaka',
		address: 'mori@studio.example',
		to: me,
		subject: 'Handoff notes for Friday',
		date: '10:18 AM',
		unread: true,
		starred: true,
		body: 'I added notes on the empty, loading, and error states. Please review the keyboard flow first.',
	},
	{
		id: 'digest',
		from: 'Studio updates',
		address: 'updates@studio.example',
		to: me,
		subject: 'Your weekly workspace digest',
		date: '9:30 AM',
		unread: true,
		body: 'This week the team finished the member directory and updated the notification settings.',
	},
	{
		id: 'theme',
		from: 'Wei Zhang',
		address: 'wei@studio.example',
		to: me,
		subject: 'Dark mode feedback',
		date: 'Yesterday',
		unread: false,
		body: 'The new contrast looks good. Could we check the selected row in the inbox with the dark theme enabled?',
	},
	{
		id: 'copy',
		from: 'Sam Fischer',
		address: 'sam@studio.example',
		to: me,
		subject: 'Updated empty-state copy',
		date: 'Yesterday',
		unread: false,
		body: 'I replaced the generic error text with a shorter message and an action that tells people how to recover.',
	},
	{
		id: 'notes',
		from: 'Studio updates',
		address: 'updates@studio.example',
		to: me,
		subject: 'Notes from last week',
		date: 'Dec 3',
		unread: false,
		archived: true,
		body: 'The team agreed to use the same controls in the documentation and the app.',
	},
];

function matchesFolder({ message, folder }: { message: Message; folder: Folder }) {
	if (folder === 'archive') return message.archived === true;
	if (folder === 'starred') return message.starred === true;
	return folder === 'inbox' && !message.archived;
}

export function Email() {
	const [messages, setMessages] = useState(initialMessages);
	const [folder, setFolder] = useState<Folder>('inbox');
	const [query, setQuery] = useState('');
	const [selectedId, setSelectedId] = useState('review');
	const [mobileReading, setMobileReading] = useState(false);
	const [draft, setDraft] = useState(emptyDraft);
	const [savedDraft, setSavedDraft] = useState<Draft | null>(null);
	const [composing, setComposing] = useState(false);

	const needle = query.trim().toLowerCase();
	const visible = messages.filter(
		(message) =>
			matchesFolder({ message, folder }) &&
			`${message.from} ${message.address} ${message.subject} ${message.body}`
				.toLowerCase()
				.includes(needle),
	);
	const selected = visible.find(({ id }) => id === selectedId);
	const visibleDraft =
		folder === 'drafts' &&
		savedDraft !== null &&
		`${savedDraft.to} ${savedDraft.subject} ${savedDraft.body}`.toLowerCase().includes(needle)
			? savedDraft
			: null;
	const unread = messages.filter((message) => message.unread && !message.archived).length;
	const folderLabel = folders.find(({ key }) => key === folder)?.label;

	const compose = (next: Draft) => {
		setDraft(next);
		setComposing(true);
	};

	const updateMessage = ({
		id,
		patch,
	}: {
		id: string;
		patch: Partial<Pick<Message, 'unread' | 'starred' | 'archived'>>;
	}) => {
		setMessages((current) =>
			current.map((message) => (message.id === id ? { ...message, ...patch } : message)),
		);
	};

	return (
		<>
			<div className="grid overflow-hidden rounded-xl border bg-card @4xl:h-[min(72vh,44rem)] @4xl:min-h-[28rem] @4xl:grid-cols-[9.5rem_minmax(14rem,1fr)_minmax(0,1.65fr)] @6xl:grid-cols-[11rem_minmax(17rem,1fr)_minmax(0,2fr)]">
				<aside className="min-w-0 space-y-3 border-b bg-muted/35 p-3 @4xl:overflow-y-auto @4xl:border-e @4xl:border-b-0">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2 className="flex items-center gap-2 px-1 text-sm font-semibold">
							<Mail aria-hidden="true" className="size-4" /> Mailbox
						</h2>
						<Button
							size="sm"
							icon={<Plus />}
							className="@4xl:w-full"
							onClick={() => compose(emptyDraft)}
						>
							Compose
						</Button>
					</div>
					<Nav
						selectedKey={folder}
						classNames={{
							list: 'flex-row flex-wrap @4xl:flex-col',
							button: 'h-8 gap-2 px-2 text-xs [&_svg]:size-3.5',
						}}
						items={folders.map((item) => ({
							...item,
							badge:
								item.key === 'inbox' && unread > 0
									? unread
									: item.key === 'drafts' && savedDraft !== null
										? 1
										: undefined,
							onClick: () => {
								setFolder(item.key);
								setSelectedId('');
								setMobileReading(false);
							},
						}))}
					/>
				</aside>

				<section
					aria-label="Message list"
					className={cn(
						'min-h-0 min-w-0 flex-col @4xl:border-e',
						mobileReading ? 'hidden @4xl:flex' : 'flex',
					)}
				>
					<div className="shrink-0 space-y-2 border-b px-3 py-3">
						<h2 className="px-1 text-sm font-semibold">{folderLabel}</h2>
						<div className="relative">
							<Input
								size="sm"
								aria-label="Search messages"
								placeholder="Search messages"
								clearable
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								classNames={{ input: 'ps-8' }}
							/>
							<Search
								aria-hidden="true"
								className="pointer-events-none absolute inset-y-0 inset-s-2.5 my-auto size-3.5 text-muted-foreground"
							/>
						</div>
					</div>
					<div className="min-h-0 overflow-y-auto p-1.5 @max-4xl:max-h-96">
						{visibleDraft !== null && (
							<Button
								variant="ghost"
								onClick={() => compose(visibleDraft)}
								className="w-full justify-start"
								icon={<FileText />}
							>
								<span className="truncate">{visibleDraft.subject || 'Untitled draft'}</span>
							</Button>
						)}
						{visible.length === 0 && visibleDraft === null && (
							<p className="p-4 text-sm text-muted-foreground">
								{needle ? 'No matching messages.' : 'No messages in this folder.'}
							</p>
						)}
						{visible.map((message) => (
							<Button
								key={message.id}
								variant={selected?.id === message.id ? 'secondary' : 'ghost'}
								aria-current={selected?.id === message.id ? 'true' : undefined}
								className="w-full min-w-0 justify-start gap-0 rounded-md px-3 py-2.5 text-start font-normal whitespace-normal focus-visible:outline-offset-0 [&>[data-slot=button-content]]:min-w-0 [&>[data-slot=button-content]]:grid-cols-1"
								onClick={() => {
									setSelectedId(message.id);
									setMobileReading(true);
									updateMessage({ id: message.id, patch: { unread: false } });
								}}
							>
								<span className="block w-full min-w-0 space-y-1">
									<span className="flex items-center gap-2">
										{message.unread && (
											<>
												<span
													aria-hidden="true"
													className="size-1.5 shrink-0 rounded-full bg-info"
												/>
												<span className="sr-only">Unread: </span>
											</>
										)}
										<span
											className={cn(
												'min-w-0 flex-1 truncate text-xs',
												message.unread && 'font-semibold',
											)}
										>
											{message.from}
										</span>
										<span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
											{message.date}
										</span>
									</span>
									<span className="block truncate text-sm font-medium">{message.subject}</span>
									<span className="block truncate text-xs text-muted-foreground">
										{message.body}
									</span>
								</span>
							</Button>
						))}
					</div>
				</section>

				<section
					aria-label="Reading pane"
					className={cn(
						'min-h-0 min-w-0 flex-col bg-layout-content',
						mobileReading ? 'flex' : 'hidden @4xl:flex',
					)}
				>
					<div className="flex min-h-12 flex-wrap items-center gap-1 border-b bg-card px-3 py-1.5">
						<Button
							variant="ghost"
							size="sm"
							className="@4xl:hidden"
							icon={<ArrowLeft />}
							onClick={() => setMobileReading(false)}
						>
							Back to messages
						</Button>
						{selected !== undefined && (
							<>
								<Button
									variant="ghost"
									size="icon-sm"
									icon={<Star className={selected.starred ? 'fill-current' : undefined} />}
									aria-label="Star message"
									aria-pressed={selected.starred === true}
									onClick={() =>
										updateMessage({ id: selected.id, patch: { starred: !selected.starred } })
									}
								/>
								<Button
									variant="ghost"
									size="sm"
									icon={<Archive />}
									onClick={() => {
										updateMessage({ id: selected.id, patch: { archived: !selected.archived } });
										setMobileReading(false);
									}}
								>
									{selected.archived ? 'Move to inbox' : 'Archive'}
								</Button>
							</>
						)}
					</div>
					{selected === undefined ? (
						<div className="grid min-h-40 flex-1 place-items-center p-6 text-sm text-muted-foreground">
							Select a message to read it.
						</div>
					) : (
						<div className="min-h-0 space-y-4 overflow-y-auto p-4 @6xl:p-5">
							<h2 className="text-base font-semibold wrap-anywhere @6xl:text-lg">
								{selected.subject}
							</h2>
							<Card
								size="sm"
								footer={
									<Button
										variant="outline"
										size="sm"
										icon={<Reply />}
										onClick={() =>
											compose({
												to: selected.address,
												subject: `Re: ${selected.subject}`,
												body: '',
											})
										}
									>
										Reply
									</Button>
								}
							>
								<div className="space-y-4">
									<div className="flex flex-wrap items-start gap-3 border-b pb-3">
										<Avatar alt={selected.from} size="sm" />
										<div className="min-w-0 flex-1">
											<p className="font-medium wrap-anywhere">{selected.from}</p>
											<p className="text-xs wrap-anywhere text-muted-foreground">
												{selected.address}
											</p>
											<p className="mt-1 text-xs wrap-anywhere text-muted-foreground">
												To: {selected.to}
											</p>
										</div>
										<span className="text-xs text-muted-foreground">{selected.date}</span>
									</div>
									<p className="max-w-[70ch] text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap">
										{selected.body}
									</p>
								</div>
							</Card>
						</div>
					)}
				</section>
			</div>

			<Dialog
				open={composing}
				onOpenChange={setComposing}
				title="Compose email"
				description="Save a draft in this demo. No email is sent."
				footer={
					<>
						<Button variant="outline" onClick={() => setComposing(false)}>
							Cancel
						</Button>
						<Button
							disabled={!draft.to.trim() && !draft.subject.trim() && !draft.body.trim()}
							onClick={() => {
								setSavedDraft(draft);
								setFolder('drafts');
								setQuery('');
								setMobileReading(false);
								setComposing(false);
							}}
						>
							Save draft
						</Button>
					</>
				}
			>
				<div className="space-y-3">
					<Field label="To">
						<Input
							type="email"
							value={draft.to}
							onChange={(event) => setDraft({ ...draft, to: event.target.value })}
						/>
					</Field>
					<Field label="Subject">
						<Input
							value={draft.subject}
							onChange={(event) => setDraft({ ...draft, subject: event.target.value })}
						/>
					</Field>
					<Field label="Message">
						<Textarea
							rows={6}
							value={draft.body}
							onChange={(event) => setDraft({ ...draft, body: event.target.value })}
						/>
					</Field>
				</div>
			</Dialog>
		</>
	);
}

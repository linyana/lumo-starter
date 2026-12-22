import type { AvatarStyle } from '@lumo/shared';
import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, type AvatarShape } from '@/components/ui/display/avatar';
import { AvatarPicker } from '@/components/ui/display/avatar-picker';
import { Button } from '@/components/ui/form/button';
import { Dialog } from '@/components/ui/overlay/dialog';
import { avatarImageUrl } from '@/lib/avatar';
import { cn } from '@/lib/utils';

export type AvatarDialogProps = {
	value?: string;
	onChange?: (value: string) => void;
	styles?: readonly AvatarStyle[];
	shape?: AvatarShape;
	loading?: boolean;
	disabled?: boolean;
	title?: ReactNode;
	description?: ReactNode;
	triggerLabel?: string;
	className?: string;
};

export function AvatarDialog({
	value,
	onChange,
	styles,
	shape = 'circle',
	loading = false,
	disabled = false,
	title = 'Avatar',
	description,
	triggerLabel = 'Change avatar',
	className,
}: AvatarDialogProps) {
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState(value);
	const [pending, setPending] = useState(false);
	const requested = useRef<string | null>(null);

	useEffect(() => {
		if (!pending || loading) return;

		const frame = requestAnimationFrame(() => {
			setPending(false);
			if (value === requested.current) setOpen(false);
		});

		return () => cancelAnimationFrame(frame);
	}, [pending, loading, value]);

	const saving = loading || pending;
	const changed = draft !== undefined && draft !== value;

	const openDialog = (): void => {
		setDraft(value);
		setOpen(true);
	};

	const save = (): void => {
		if (draft === undefined || !changed) return;
		requested.current = draft;
		setPending(true);
		onChange?.(draft);
	};

	return (
		<>
			<button
				type="button"
				aria-label={triggerLabel}
				aria-busy={saving || undefined}
				disabled={disabled || saving}
				className={cn(
					'group relative inline-grid cursor-pointer place-items-center outline-ring',
					'focus-visible:outline-2 focus-visible:outline-offset-2',
					'disabled:cursor-not-allowed disabled:opacity-60',
					shape === 'circle' ? 'rounded-full' : 'rounded-md',
					className,
				)}
				onClick={openDialog}
			>
				<Avatar alt="" shape={shape} size="lg" src={avatarImageUrl(value)} />
				<span
					aria-hidden="true"
					className={cn(
						'absolute inset-0 grid place-items-center bg-black/45 text-white',
						'transition-opacity duration-(--duration-state)',
						shape === 'circle' ? 'rounded-full' : 'rounded-md',
						'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
					)}
				>
					<Pencil className="size-4" />
				</span>
			</button>

			<Dialog
				open={open}
				onOpenChange={(next) => {
					setOpen(next);
					if (!next) setPending(false);
				}}
				title={title}
				description={description}
				className="w-[34rem] max-w-[calc(100dvw-2rem)]"
				classNames={{
					content: 'gap-0 py-0',
					header: 'border-b bg-muted/35 px-6 py-5',
					body: 'px-6 py-5',
					footer: 'border-t bg-muted/20 px-6 py-4',
				}}
				footer={
					<>
						<Button variant="outline" disabled={saving} onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<Button loading={saving} disabled={!changed || saving} onClick={save}>
							Save
						</Button>
					</>
				}
			>
				<AvatarPicker
					styles={styles}
					shape={shape}
					value={draft}
					loading={saving}
					onChange={setDraft}
				/>
			</Dialog>
		</>
	);
}

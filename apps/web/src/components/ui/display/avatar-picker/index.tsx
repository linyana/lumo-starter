import { parseAvatarDescriptor, randomAvatarSeed, type AvatarStyle } from '@lumo/shared';
import {
	Mountain,
	Orbit,
	PenLine,
	RefreshCw,
	Smile,
	ThumbsUp,
	UserRound,
	UsersRound,
	Waves,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar, type AvatarShape } from '@/components/ui/display/avatar';
import { Button } from '@/components/ui/form/button';
import { Tabs } from '@/components/ui/navigation/tabs';
import { AVATAR_STYLES, avatarImageUrl, avatarPresets } from '@/lib/avatar';
import { cn } from '@/lib/utils';

const STYLE_LABELS: Record<AvatarStyle, string> = {
	landscape: 'Landscape',
	lorelei: 'Lorelei',
	micah: 'Micah',
	notionists: 'Notionists',
	'open-peeps': 'Peeps',
	personas: 'Personas',
	planets: 'Planets',
	thumbs: 'Thumbs',
	waves: 'Waves',
};

const STYLE_ICONS: Record<AvatarStyle, typeof UsersRound> = {
	landscape: Mountain,
	lorelei: UserRound,
	micah: UserRound,
	notionists: PenLine,
	'open-peeps': Smile,
	personas: UsersRound,
	planets: Orbit,
	thumbs: ThumbsUp,
	waves: Waves,
};

export type AvatarPickerProps = {
	value?: string;
	defaultValue?: string;
	onChange?: (value: string) => void;
	styles?: readonly AvatarStyle[];
	shape?: AvatarShape;
	count?: number;
	disabled?: boolean;
	loading?: boolean;
	className?: string;
};

export function AvatarPicker({
	value,
	defaultValue,
	onChange,
	styles = AVATAR_STYLES,
	shape = 'circle',
	count = 15,
	disabled = false,
	loading = false,
	className,
}: AvatarPickerProps) {
	const [held, setHeld] = useState(defaultValue);
	const chosen = value === undefined ? held : value;
	const parsed = chosen === undefined ? null : parseAvatarDescriptor(chosen);
	const [viewStyle, setViewStyle] = useState<AvatarStyle | null>(null);
	const [batch, setBatch] = useState(() => randomAvatarSeed().slice(0, 8));
	const offered = (style: AvatarStyle | null): style is AvatarStyle =>
		style !== null && styles.includes(style);
	const activeStyle = offered(viewStyle)
		? viewStyle
		: offered(parsed?.style ?? null)
			? parsed!.style
			: styles[0]!;
	const locked = disabled || loading;

	const choose = (next: string): void => {
		if (value === undefined) setHeld(next);
		if (next !== chosen) onChange?.(next);
	};

	const shuffle = (): void => {
		setBatch(randomAvatarSeed().slice(0, 8));
	};

	const gridFor = (style: AvatarStyle) => (
		<div
			role="group"
			aria-label={`${STYLE_LABELS[style]} avatars`}
			className="grid grid-cols-5 gap-1.5"
		>
			{avatarPresets({ batch, count, style }).map((preset) => {
				const selected = preset === chosen;

				return (
					<button
						key={preset}
						type="button"
						aria-label={`Avatar ${STYLE_LABELS[style]}`}
						aria-pressed={selected}
						disabled={locked}
						className={cn(
							'grid cursor-pointer place-items-center rounded-lg p-0.5 transition-colors duration-(--duration-state)',
							'outline-ring hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2',
							'aria-pressed:bg-muted aria-pressed:outline-2 aria-pressed:outline-offset-2',
							'disabled:cursor-not-allowed disabled:opacity-50',
						)}
						onClick={() => choose(preset)}
					>
						<Avatar alt="" shape={shape} size="lg" src={avatarImageUrl(preset)} />
					</button>
				);
			})}
		</div>
	);

	const tabs = styles.map((style) => {
		const Icon = STYLE_ICONS[style];

		return {
			content: style === activeStyle ? gridFor(style) : null,
			disabled: locked,
			icon: <Icon aria-hidden="true" />,
			label: STYLE_LABELS[style],
			value: style,
		};
	});

	return (
		<div
			data-slot="avatar-picker"
			aria-busy={loading || undefined}
			className={cn('relative grid gap-3', className)}
		>
			<div className="flex items-center gap-2">
				<Avatar
					alt=""
					shape={shape}
					size="lg"
					src={chosen === undefined ? undefined : avatarImageUrl(chosen)}
				/>
				<span className="text-xs text-muted-foreground">Selected avatar</span>
			</div>

			<Tabs
				ariaLabel="Avatar style"
				items={tabs}
				size="sm"
				value={activeStyle}
				className="gap-3"
				classNames={{
					list: 'max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
					tab: 'shrink-0',
				}}
				onChange={(next) => {
					if (offered(next as AvatarStyle)) setViewStyle(next as AvatarStyle);
				}}
			/>

			<div className="flex items-center justify-center gap-1">
				<span className="text-xs text-muted-foreground">None of these fit?</span>
				<Button
					variant="link"
					size="xs"
					icon={<RefreshCw aria-hidden="true" />}
					disabled={locked}
					onClick={shuffle}
				>
					Refresh batch
				</Button>
			</div>
		</div>
	);
}

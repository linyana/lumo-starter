import { PROVIDER_PRESETS, type ProviderKind, type ProviderPreset } from '@lumo/shared';
import { Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { BrandIcon, Button, Dialog, Input, ScrollArea } from '@/components';
import { ProviderEditor } from '../common/editor';
import { DIALOG_FRAME } from '../common/form';

type IPropsType = {
	onCreated: () => void;
};

type Pick = ProviderPreset | 'custom';

const KIND_SECTIONS: { kind: ProviderKind; title: string; hint: string }[] = [
	{ kind: 'vendor', title: 'Vendors', hint: "The makers' own APIs" },
	{ kind: 'relay', title: 'Relays', hint: 'One key, many vendors' },
];

const matchesQuery = ({ preset, query }: { preset: ProviderPreset; query: string }): boolean => {
	const needle = query.trim().toLowerCase();
	if (needle === '') return true;

	return [
		preset.name,
		preset.id,
		preset.short,
		preset.note,
		preset.chat,
		preset.responses,
		preset.anthropic,
	]
		.filter((part): part is string => part !== undefined)
		.some((part) => part.toLowerCase().includes(needle));
};

const PickerDialog = ({
	open,
	onOpenChange,
	onPick,
	children,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onPick: (pick: Pick) => void;
	children?: ReactNode;
}) => {
	const [query, setQuery] = useState('');
	const [customHidden, setCustomHidden] = useState(false);
	const observerRef = useRef<IntersectionObserver | null>(null);
	const shown = PROVIDER_PRESETS.filter((preset) => matchesQuery({ preset, query }));

	const observeCustomSection = useCallback((node: HTMLElement | null) => {
		observerRef.current?.disconnect();
		observerRef.current = null;
		if (node === null) return;

		const observer = new IntersectionObserver(
			([entry]) => setCustomHidden(entry?.isIntersecting === false),
			{ threshold: 0 },
		);
		observer.observe(node);
		observerRef.current = observer;
	}, []);

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			title="Add provider"
			description="Pick a vendor to connect, or set up any OpenAI or Anthropic compatible endpoint."
			className="w-[64rem] max-w-[calc(100dvw-2rem)]"
			classNames={DIALOG_FRAME}
			footer={
				<Button variant="outline" onClick={() => onOpenChange(false)}>
					Cancel
				</Button>
			}
		>
			<div className="flex items-center">
				<Input
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					placeholder="Find a vendor"
					aria-label="Find a vendor"
					clearable
					className="min-w-0 flex-1"
				/>
				<motion.div
					initial={false}
					animate={{ width: customHidden ? 'auto' : 0, marginLeft: customHidden ? 8 : 0 }}
					transition={{ duration: 0.1, ease: 'easeInOut', delay: customHidden ? 0 : 0.1 }}
					className="overflow-hidden"
				>
					<motion.div
						initial={false}
						animate={{ y: customHidden ? 0 : '100%' }}
						transition={{
							duration: 0.1,
							ease: 'easeOut',
							delay: customHidden ? 0.1 : 0,
						}}
					>
						<Button
							variant="outline"
							icon={<Plus className="size-4" />}
							onClick={() => onPick('custom')}
						>
							Custom provider
						</Button>
					</motion.div>
				</motion.div>
			</div>

			<ScrollArea height={440} className="-mx-6 mt-3">
				<div className="space-y-4 px-6 pb-2">
					<section ref={observeCustomSection} className="space-y-2">
						<div className="flex items-baseline gap-2">
							<h3 className="text-xs font-medium">Custom</h3>
							<span className="text-xs text-muted-foreground">
								Any OpenAI or Anthropic compatible endpoint
							</span>
						</div>
						<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
							<Button
								variant="ghost"
								icon={<BrandIcon name="generic" className="size-4" />}
								className="justify-start"
								onClick={() => onPick('custom')}
							>
								Custom provider
							</Button>
						</div>
					</section>

					{KIND_SECTIONS.map(({ kind, title, hint }) => {
						const items = shown.filter((preset) => preset.kind === kind);
						if (items.length === 0) return null;

						return (
							<section key={kind} className="space-y-2">
								<div className="flex items-baseline gap-2">
									<h3 className="text-xs font-medium">{title}</h3>
									{hint !== '' && <span className="text-xs text-muted-foreground">{hint}</span>}
								</div>
								<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
									{items.map((preset) => (
										<Button
											key={preset.id}
											variant="ghost"
											icon={<BrandIcon name={preset.icon} className="size-4" />}
											className="justify-start"
											title={preset.note ?? preset.name}
											onClick={() => onPick(preset)}
										>
											<span className="truncate">{preset.short ?? preset.name}</span>
										</Button>
									))}
								</div>
							</section>
						);
					})}

					{shown.length === 0 && (
						<div className="space-y-2 py-6 text-center">
							<p className="text-sm text-muted-foreground">Nothing called “{query.trim()}”.</p>
							<Button variant="link" onClick={() => onPick('custom')}>
								Add it as a custom provider
							</Button>
						</div>
					)}
				</div>
			</ScrollArea>
			{children}
		</Dialog>
	);
};

export const CreateProvider = ({ onCreated }: IPropsType) => {
	const [picking, setPicking] = useState(false);
	const [picked, setPicked] = useState<Pick | null>(null);

	return (
		<>
			<Button onClick={() => setPicking(true)}>Add provider</Button>
			<PickerDialog
				open={picking}
				onOpenChange={(open) => {
					setPicking(open);
					if (!open) setPicked(null);
				}}
				onPick={setPicked}
			>
				{picked !== null && (
					<ProviderEditor
						key={picked === 'custom' ? 'custom' : picked.id}
						preset={picked === 'custom' ? null : picked}
						open
						onOpenChange={(open) => {
							if (!open) setPicked(null);
						}}
						onSaved={() => {
							setPicked(null);
							setPicking(false);
							onCreated();
						}}
					/>
				)}
			</PickerDialog>
		</>
	);
};

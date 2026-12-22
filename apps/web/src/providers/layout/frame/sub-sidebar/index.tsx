import { ArrowLeft } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button, ScrollArea } from '@/components';
import { cn } from '@/lib/utils';

export type SubSidebarProps = {
	open: boolean;
	title?: ReactNode;
	description?: ReactNode;
	backLabel?: string;
	onBack?: () => void;
	children?: ReactNode;
};

export function SubSidebar({
	open,
	title,
	description,
	backLabel = 'Back',
	onBack,
	children,
}: SubSidebarProps) {
	const [rendered, setRendered] = useState(open);

	useEffect(() => {
		if (open) {
			setRendered(true);
			return;
		}

		const timer = window.setTimeout(() => setRendered(false), 200);
		return () => window.clearTimeout(timer);
	}, [open]);

	useEffect(() => {
		if (!open || onBack === undefined) return;

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || event.defaultPrevented) return;
			if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
			onBack();
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open, onBack]);

	return (
		<aside
			data-slot="layout-sub-sidebar"
			data-open={open ? '' : undefined}
			inert={!open}
			className={cn(
				'hidden h-full shrink-0 overflow-hidden md:block',
				'transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
				open ? 'w-(--sub-sidebar-width)' : 'w-0',
			)}
		>
			<div
				data-slot="layout-sub-sidebar-panel"
				className={cn(
					'flex h-full w-(--sub-sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
					'transition-[opacity,translate] duration-200 ease-(--ease-overlay) motion-reduce:transition-none',
					open ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0',
				)}
			>
				<div
					data-slot="layout-sub-sidebar-header"
					className="flex h-(--sb-band) shrink-0 items-center gap-(--sb-gap) px-(--sb-pad)"
				>
					{onBack !== undefined && (
						<Button
							variant="ghost"
							size="sm"
							icon={<ArrowLeft />}
							aria-label={backLabel}
							onClick={onBack}
							className="size-(--sb-row) shrink-0 rounded-(--sb-radius) p-0 text-muted-foreground hover:text-foreground [&_svg]:size-(--sb-icon)"
						/>
					)}
					<div className="flex min-w-0 flex-1 flex-col">
						{title !== undefined && (
							<p className="truncate text-sm font-semibold tracking-tight">{title}</p>
						)}
						{description !== undefined && (
							<p className="truncate text-xs text-muted-foreground">{description}</p>
						)}
					</div>
				</div>
				<ScrollArea className="flex-1" classNames={{ viewport: 'overflow-x-clip p-(--sb-pad)' }}>
					{open || rendered ? children : null}
				</ScrollArea>
			</div>
		</aside>
	);
}

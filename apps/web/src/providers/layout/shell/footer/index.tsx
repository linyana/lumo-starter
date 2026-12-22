import { BookOpen, CircleHelp, Keyboard, MessageSquare, Settings } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { Button, Menu, type MenuEntry } from '@/components';
import { workspaceHref } from '@/lib';
import { cn } from '@/lib/utils';
import { paths } from '@/paths';
import { useAuth } from '@/providers/auth';

// Placeholder destinations until the help site exists.
const HELP_LINKS = {
	docs: 'https://docs.lumo.app',
	shortcuts: 'https://docs.lumo.app/shortcuts',
	feedback: 'https://docs.lumo.app/feedback',
};

const openHelp = (url: string) => {
	window.open(url, '_blank', 'noopener,noreferrer');
};

const helpItems: MenuEntry[] = [
	{
		label: 'Documentation',
		icon: <BookOpen />,
		onClick: () => openHelp(HELP_LINKS.docs),
	},
	{
		label: 'Keyboard shortcuts',
		icon: <Keyboard />,
		onClick: () => openHelp(HELP_LINKS.shortcuts),
	},
	{
		label: 'Feedback',
		icon: <MessageSquare />,
		onClick: () => openHelp(HELP_LINKS.feedback),
	},
];

const iconButton = cn(
	'size-(--sb-row) rounded-(--sb-radius) p-0 [&_svg]:size-(--sb-icon)',
	'text-muted-foreground hover:text-foreground',
);

export const ShellFooter = () => {
	const { workspace } = useAuth();
	const { pathname } = useLocation();
	const settingsHref =
		workspace === null ? null : workspaceHref({ slug: workspace.slug, path: paths.settings });
	const settingsActive =
		settingsHref !== null && (pathname === settingsHref || pathname.startsWith(`${settingsHref}/`));

	return (
		<div className="flex items-center gap-0 group-data-compact:flex-col">
			<Menu
				side="top"
				align="start"
				items={helpItems}
				trigger={
					<Button
						variant="ghost"
						size="sm"
						className={iconButton}
						aria-label="Help center"
						icon={<CircleHelp />}
					/>
				}
			/>
			{settingsHref !== null && (
				<Button
					variant="ghost"
					size="sm"
					className={cn(iconButton, settingsActive && 'text-foreground')}
					aria-label="Settings"
					icon={<Settings />}
					nativeButton={false}
					render={<NavLink to={settingsHref} />}
				/>
			)}
		</div>
	);
};

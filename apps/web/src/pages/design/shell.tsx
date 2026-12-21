import { Boxes, FlaskConical, LayoutGrid, Palette, Ruler, Search } from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Button, inputVariants } from '@/components';
import { cn } from '@/lib/utils';
import { Layout, type LayoutNavEntry } from '@/providers/layout';
import { ThemeToggle } from '@/providers/theme';
import { components } from './components/manifest';
import { DesignSearch, SearchShortcut } from './search';
import { TokenEditorProvider } from './tokens/editor';

const componentHref = (name: string): string => `/design/components/${name}`;

const byName = [...components].sort((a, b) => a.name.localeCompare(b.name));

const nav: LayoutNavEntry[] = [
	{
		type: 'group',
		label: 'Workspace',
		children: [
			{
				type: 'item',
				key: 'overview',
				label: 'Overview',
				href: '/design/components',
				icon: <LayoutGrid />,
				render: <NavLink to="/design/components" end />,
			},
			{
				type: 'item',
				key: 'playground',
				label: 'Playground',
				href: '/design',
				icon: <FlaskConical />,
				render: <NavLink to="/design" end />,
			},
			{
				type: 'item',
				key: 'tokens',
				label: 'Tokens',
				href: '/design/tokens',
				icon: <Palette />,
				render: <NavLink to="/design/tokens" />,
			},
			{
				type: 'item',
				key: 'concepts',
				label: 'Concepts',
				href: '/design/concepts',
				icon: <Ruler />,
				render: <NavLink to="/design/concepts" />,
			},
		],
	},
	{ type: 'separator' },
	{
		type: 'item',
		key: 'components',
		label: 'Components',
		icon: <Boxes />,
		defaultOpen: true,
		children: byName.map((item) => ({
			type: 'item' as const,
			key: item.name,
			label: item.name,
			href: componentHref(item.name),
			render: <NavLink to={componentHref(item.name)} />,
		})),
	},
];

const keysByHref = (entries: LayoutNavEntry[]): Map<string, string> =>
	new Map(
		entries.flatMap((entry): [string, string][] => {
			if (entry.type === 'separator' || entry.type === 'skeleton') return [];
			if (entry.type === 'group') return [...keysByHref(entry.children)];
			const own: [string, string][] = entry.href === undefined ? [] : [[entry.href, entry.key]];
			return [...own, ...keysByHref(entry.children ?? [])];
		}),
	);

const selectedKeys = keysByHref(nav);

const SearchRow = ({ onOpen, shortcut }: { onOpen: () => void; shortcut: string }) => (
	<Button
		variant="ghost"
		pressable={false}
		className={cn(
			inputVariants({ size: 'md' }),
			'w-full justify-start font-normal text-muted-foreground hover:text-foreground [&_svg]:size-4',
		)}
		icon={<Search />}
		aria-haspopup="dialog"
		aria-keyshortcuts="Control+k Meta+k"
		onClick={onOpen}
	>
		<span className="truncate">Search</span>
		<SearchShortcut>{shortcut}</SearchShortcut>
	</Button>
);

export const DesignShell = ({
	children,
	wide = false,
}: {
	children: ReactNode;
	wide?: boolean;
}) => {
	const { pathname } = useLocation();
	const [searchOpen, setSearchOpen] = useState(false);
	const shortcut = useMemo(
		() => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K'),
		[],
	);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (
				event.defaultPrevented ||
				event.isComposing ||
				event.repeat ||
				event.altKey ||
				event.shiftKey ||
				!(event.metaKey || event.ctrlKey) ||
				event.key.toLowerCase() !== 'k'
			) {
				return;
			}
			if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
			event.preventDefault();
			setSearchOpen(true);
		};

		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, []);

	return (
		<TokenEditorProvider>
			<Layout
				nav={nav}
				selectedKey={selectedKeys.get(pathname)}
				logo={
					<span className="flex items-center gap-2">
						<img src="/logo.svg" alt="" className="size-5 shrink-0" />
						<span className="text-base font-semibold tracking-tight">Lumo</span>
					</span>
				}
				title="Design"
				brandActions={<ThemeToggle />}
				toolbar={<SearchRow onOpen={() => setSearchOpen(true)} shortcut={shortcut} />}
				resetScrollKey={pathname}
				footer={<span className="text-xs text-muted-foreground">dev only</span>}
			>
				<Layout.Content>
					<div className={cn('@container mx-auto w-full min-w-0 space-y-6', !wide && 'max-w-6xl')}>
						{children}
					</div>
				</Layout.Content>
			</Layout>
			<DesignSearch open={searchOpen} onOpenChange={setSearchOpen} />
		</TokenEditorProvider>
	);
};

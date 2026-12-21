import { Search } from 'lucide-react';
import { Button, Tooltip } from '@/components';

export const SearchTrigger = ({ onOpen, shortcut }: { onOpen: () => void; shortcut: string }) => (
	<Tooltip content={`Search (${shortcut})`} side="bottom">
		<Button
			variant="ghost"
			size="sm"
			className="size-(--sb-row) rounded-(--sb-radius) p-0 text-muted-foreground hover:text-foreground [&_svg]:size-(--sb-icon)"
			icon={<Search />}
			aria-label="Search"
			aria-haspopup="dialog"
			aria-keyshortcuts="Control+k Meta+k"
			onClick={onOpen}
		/>
	</Tooltip>
);

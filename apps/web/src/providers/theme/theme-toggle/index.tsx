import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components';
import { useTheme } from '../use-theme';

export const ThemeToggle = () => {
	const { resolved, setTheme } = useTheme();
	const dark = resolved === 'dark';

	return (
		<Button
			type="button"
			variant="ghost"
			size="sm"
			className="size-(--sb-row) rounded-(--sb-radius) p-0 text-muted-foreground hover:text-foreground [&_svg]:size-(--sb-icon)"
			aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
			aria-pressed={dark}
			icon={dark ? <Sun /> : <Moon />}
			onClick={() => setTheme(dark ? 'light' : 'dark')}
		/>
	);
};

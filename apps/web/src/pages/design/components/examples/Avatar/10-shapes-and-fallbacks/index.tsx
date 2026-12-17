import { Bot } from 'lucide-react';
import { Avatar } from '@/components';

export const title = 'Images, initials, and custom fallbacks';
export const description =
	'Use a circle for people and a square for a workspace or bot. Initials or a custom icon appear when there is no image.';

export default function Example() {
	return (
		<ul className="flex flex-wrap gap-x-6 gap-y-4 text-sm">
			<li className="flex items-center gap-2">
				<Avatar src="/logo.svg" alt="Studio" shape="square" />
				Workspace image
			</li>
			<li className="flex items-center gap-2">
				<Avatar alt="Mori Chen" />
				Member initials
			</li>
			<li className="flex items-center gap-2">
				<Avatar
					alt="Release bot"
					shape="square"
					fallback={<Bot aria-hidden="true" className="size-4" />}
				/>
				Bot icon
			</li>
		</ul>
	);
}

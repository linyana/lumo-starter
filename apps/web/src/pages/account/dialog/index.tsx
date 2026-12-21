import { CircleUserRound, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Dialog, Nav, Separator } from '@/components';
import { PreferenceSection } from '../preference';
import { ProfileSection } from '../profile';

const SECTIONS = [
	{ key: 'profile', label: 'Profile', icon: <CircleUserRound /> },
	{ key: 'preference', label: 'Preference', icon: <SlidersHorizontal /> },
] as const;

type Section = (typeof SECTIONS)[number]['key'];

export const AccountDialog = ({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) => {
	const [section, setSection] = useState<Section>('profile');

	return (
		<Dialog
			open={open}
			onOpenChange={onOpenChange}
			title="Account"
			description="Your own settings. They follow you across workspaces."
			className="h-[36rem] max-h-[calc(100dvh-2rem)] w-[56rem] max-w-[calc(100dvw-2rem)]"
		>
			<div className="flex flex-col gap-6 sm:flex-row">
				<nav aria-label="Account sections" className="sm:w-40 sm:shrink-0">
					<Nav
						items={[...SECTIONS]}
						selectedKey={section}
						onSelect={(key) => {
							setSection(key as Section);
						}}
						classNames={{ group: 'p-0' }}
					/>
				</nav>
				<Separator orientation="vertical" className="hidden self-stretch sm:block" />
				<div className="min-w-0 flex-1">
					{section === 'profile' ? <ProfileSection /> : <PreferenceSection />}
				</div>
			</div>
		</Dialog>
	);
};

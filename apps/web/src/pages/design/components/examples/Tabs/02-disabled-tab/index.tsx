import { Tabs } from '@/components';

export const title = 'Disabled tab';
export const description =
	'Keep an unavailable tab visible while users switch between the other panels.';

export default function Example() {
	return (
		<Tabs
			ariaLabel="Report views"
			defaultValue="scheduled"
			items={[
				{ value: 'drafts', label: 'Drafts', content: 'Reports that have not been scheduled.' },
				{
					value: 'shared',
					label: 'Shared',
					content: 'Reports shared with your team.',
					disabled: true,
				},
				{ value: 'scheduled', label: 'Scheduled', content: 'Reports ready for the next delivery.' },
			]}
		/>
	);
}

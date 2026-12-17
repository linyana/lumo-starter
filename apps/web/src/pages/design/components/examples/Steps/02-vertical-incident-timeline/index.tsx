import { Steps } from '@/components';

export const title = 'Vertical incident timeline';
export const description =
	'Use dots and descriptions to show where a recovery stopped and what comes next.';

export default function Example() {
	return (
		<Steps
			orientation="vertical"
			variant="dot"
			current={1}
			items={[
				{ title: 'Detect delay', description: 'The first scheduled export missed its window.' },
				{
					title: 'Restart export worker',
					description: 'Restart failed. The export queue is paused.',
					status: 'error',
				},
				{ title: 'Verify delivery', description: 'Check that the next scheduled export arrives.' },
			]}
		/>
	);
}

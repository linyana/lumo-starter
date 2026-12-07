import { Tabs } from '@/components';
import { DesignIntro } from '../intro';
import { DesignShell } from '../shell';
import { Email } from './email';
import { Members } from './members';
import { Preferences } from './preferences';

export const DesignPlaygroundPage = () => (
	<DesignShell wide>
		<DesignIntro
			title="Playground"
			description="Try everyday workspace flows built with the same components as the app."
		/>
		<Tabs
			ariaLabel="Playground examples"
			size="sm"
			keepMounted
			classNames={{
				list: 'max-w-full overflow-x-auto',
				tab: 'shrink-0 focus-visible:outline-offset-0',
				indicator: 'motion-reduce:transition-none',
				panel: 'motion-reduce:transition-none',
			}}
			items={[
				{ value: 'email', label: 'Email', content: <Email /> },
				{ value: 'list', label: 'List', content: <Members /> },
				{ value: 'preferences', label: 'Preferences', content: <Preferences /> },
			]}
		/>
	</DesignShell>
);

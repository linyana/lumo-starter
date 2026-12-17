import { Switch } from '@/components';

export const title = 'Preference states';
export const description =
	'Compare preferences that start on or off with ones that cannot be changed or are saving.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-x-8 gap-y-4">
			<div className="space-y-3">
				<Switch label="Mention alerts" defaultValue />
				<Switch label="Weekly summary" />
			</div>
			<div className="space-y-3">
				<Switch label="Security alerts" defaultValue disabled />
				<Switch label="Quiet hours" value loading />
			</div>
		</div>
	);
}

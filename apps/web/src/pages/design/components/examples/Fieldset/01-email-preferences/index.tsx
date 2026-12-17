import { Checkbox, Fieldset } from '@/components';

export const title = 'Email preferences';
export const description =
	'Use legends to distinguish report delivery from alerts that need attention.';

export default function Example() {
	return (
		<div className="flex w-full max-w-md flex-wrap gap-x-8 gap-y-5">
			<Fieldset legend="Scheduled reports" className="basis-44">
				<Checkbox label="Weekly activity summary" defaultValue />
				<Checkbox label="Monthly access review" />
			</Fieldset>
			<Fieldset legend="Account alerts" className="basis-44">
				<Checkbox label="New sign-in" defaultValue />
				<Checkbox label="Billing changes" defaultValue />
			</Fieldset>
		</div>
	);
}

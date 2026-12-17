import { DatePicker, DateRangePicker } from '@/components';

export const title = 'Invoice periods';
export const description =
	'Pick an accounting year or narrow the view to a range of billing months.';

export default function Example() {
	return (
		<div className="flex w-full max-w-lg flex-wrap gap-4">
			<div className="grid min-w-36 flex-1 gap-2">
				<p className="text-sm">Accounting year</p>
				<DatePicker ariaLabel="Accounting year" picker="year" defaultValue={new Date(2027, 0, 1)} />
			</div>
			<div className="grid min-w-56 flex-1 gap-2">
				<p className="text-sm">Billing months</p>
				<DateRangePicker
					ariaLabel="Billing months"
					picker="month"
					format="MMM YYYY"
					defaultValue={[new Date(2027, 0, 1), new Date(2027, 2, 1)]}
					startPlaceholder="First month"
					endPlaceholder="Last month"
					clearable
					clearLabel="Clear billing months"
				/>
			</div>
		</div>
	);
}

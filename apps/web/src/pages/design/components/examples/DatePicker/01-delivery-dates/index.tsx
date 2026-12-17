import { DatePicker } from '@/components';

export const title = 'Delivery dates';
export const description =
	'Offer weekdays in the delivery window and keep the original order date locked.';

export default function Example() {
	return (
		<div className="flex w-full max-w-md flex-wrap gap-4">
			<div className="grid min-w-40 flex-1 gap-2">
				<p className="text-sm">Delivery date</p>
				<DatePicker
					ariaLabel="Delivery date"
					defaultValue={new Date(2027, 5, 14)}
					minDate={new Date(2027, 5, 14)}
					maxDate={new Date(2027, 5, 25)}
					disabledDate={(date) => date.getDay() === 0 || date.getDay() === 6}
					weekStartsOn={1}
					showToday={false}
				/>
			</div>
			<div className="grid min-w-40 flex-1 gap-2">
				<p className="text-sm">Original order date</p>
				<DatePicker ariaLabel="Original order date" defaultValue={new Date(2027, 5, 10)} disabled />
			</div>
		</div>
	);
}

import { Slider } from '@/components';

export const title = 'Stepped values';
export const description =
	'Change a seat limit in steps of five and compare it with a limit set by policy.';

export default function Example() {
	return (
		<div className="flex w-full max-w-xl flex-wrap gap-6">
			<div className="min-w-0 flex-1 basis-44">
				<Slider label="Seat limit" min={5} max={50} step={5} defaultValue={20} />
			</div>
			<div className="min-w-0 flex-1 basis-44">
				<Slider label="Managed limit" min={5} max={50} step={5} defaultValue={35} disabled />
			</div>
		</div>
	);
}

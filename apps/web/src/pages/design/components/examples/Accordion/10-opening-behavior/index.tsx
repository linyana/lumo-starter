import { Accordion } from '@/components';

export const title = 'Single and multiple open panels';
export const description =
	'Open another item in each group. The first group replaces the open panel; the second lets both stay open.';

export default function Example() {
	const items = [
		{
			value: 'billing',
			title: 'Billing cycle',
			content: 'Invoices are issued on the first of each month.',
		},
		{
			value: 'access',
			title: 'Billing access',
			content: 'Workspace owners can update the payment method.',
		},
	];

	return (
		<div className="grid w-full max-w-2xl gap-5 sm:grid-cols-2">
			<div>
				<p className="mb-2 text-xs font-medium text-muted-foreground">One at a time</p>
				<Accordion items={items} defaultValue={['billing']} />
			</div>
			<div>
				<p className="mb-2 text-xs font-medium text-muted-foreground">Multiple at once</p>
				<Accordion items={items} defaultValue={['billing']} multiple />
			</div>
		</div>
	);
}

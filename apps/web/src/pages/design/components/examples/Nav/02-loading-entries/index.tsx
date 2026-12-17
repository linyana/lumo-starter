import { Nav } from '@/components';

export const title = 'Loading entries';
export const description = 'Keep the project navigation in place while its items load.';

export default function Example() {
	return (
		<div role="status" className="w-full max-w-48">
			<p className="sr-only">Loading project navigation.</p>
			<div aria-hidden="true">
				<Nav
					items={[
						{
							type: 'group',
							label: 'Projects',
							children: [
								{ type: 'skeleton', showIcon: true, width: '65%' },
								{ type: 'skeleton', showIcon: true, width: '45%' },
								{ type: 'skeleton', showIcon: true, width: '55%' },
							],
						},
					]}
				/>
			</div>
		</div>
	);
}

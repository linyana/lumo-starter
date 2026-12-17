import { Trash2 } from 'lucide-react';
import { Button } from '@/components';

export const title = 'Delete states';
export const description =
	'Show when deletion is available, in progress, or blocked by permissions.';

export default function Example() {
	return (
		<div className="flex flex-wrap gap-4">
			<div className="grid justify-items-start gap-2">
				<p className="text-sm text-muted-foreground">Available</p>
				<Button color="destructive" icon={<Trash2 />}>
					Delete export
				</Button>
			</div>
			<div className="grid justify-items-start gap-2">
				<p className="text-sm text-muted-foreground">Deleting</p>
				<Button color="destructive" icon={<Trash2 />} loading>
					Delete export
				</Button>
			</div>
			<div className="grid justify-items-start gap-2">
				<p className="text-sm text-muted-foreground">No permission</p>
				<Button color="destructive" icon={<Trash2 />} disabled>
					Delete export
				</Button>
			</div>
		</div>
	);
}

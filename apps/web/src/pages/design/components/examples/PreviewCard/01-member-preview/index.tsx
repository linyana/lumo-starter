import { Avatar, Badge, Button, PreviewCard } from '@/components';

export const title = 'Member preview';
export const description =
	'Hover or focus a name to see who owns the schedule without navigating away.';

export default function Example() {
	return (
		<div className="text-sm">
			<span className="text-muted-foreground">Maintenance owner: </span>
			<PreviewCard
				side="top"
				arrow
				content={
					<div className="grid gap-3">
						<div className="flex items-center gap-3">
							<Avatar alt="Mina Park" />
							<div>
								<p className="text-sm font-medium">Mina Park</p>
								<p className="text-xs text-muted-foreground">Release engineering</p>
							</div>
						</div>
						<Badge variant="soft" color="info" className="justify-self-start">
							On call this week
						</Badge>
					</div>
				}
			>
				<Button variant="link" size="sm">
					Mina Park
				</Button>
			</PreviewCard>
		</div>
	);
}

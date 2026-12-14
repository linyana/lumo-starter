import { Badge } from '@/components';

/** Where a role comes from: "Custom" on a card tag, said in full where there is room. */
export const RoleOrigin = ({ system, compact = false }: { system: boolean; compact?: boolean }) =>
	system ? (
		<Badge variant="outline" color="neutral">
			From code
		</Badge>
	) : (
		<Badge variant="soft" color="info">
			{compact ? 'Custom' : 'This workspace'}
		</Badge>
	);

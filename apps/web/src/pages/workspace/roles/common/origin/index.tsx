import { Badge } from '@/components';

/** Where a role comes from: "Custom" on a card tag, said in full where there is room. */
export const RoleOrigin = ({ system }: { system: boolean }) =>
	system ? (
		<Badge color="neutral">SYSTEM</Badge>
	) : (
		<Badge variant="soft" color="info">
			CUSTOM
		</Badge>
	);

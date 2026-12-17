import { useState } from 'react';
import { Checkbox } from '@/components';

export const title = 'Select all exports';
export const description =
	'Show a mixed state when only some exports are selected, and toggle the group from its parent.';

export default function Example() {
	const [members, setMembers] = useState(true);
	const [auditLog, setAuditLog] = useState(false);

	return (
		<div className="grid gap-2">
			<Checkbox
				label="Select all exports"
				value={members && auditLog}
				indeterminate={members !== auditLog}
				onChange={(checked) => {
					setMembers(checked);
					setAuditLog(checked);
				}}
			/>
			<div className="flex flex-wrap gap-x-4 gap-y-2 ps-6">
				<Checkbox label="Workspace members" value={members} onChange={setMembers} />
				<Checkbox label="Audit log" value={auditLog} onChange={setAuditLog} />
			</div>
		</div>
	);
}

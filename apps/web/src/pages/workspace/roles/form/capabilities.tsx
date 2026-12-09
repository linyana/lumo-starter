import {
	childrenOf,
	entryOf,
	PERMISSION_GROUPS,
	PERMISSION_KEYS,
	permissionTree,
	resourceMetaOf,
	type Permission,
	type PermissionGroup,
	type PermissionRow,
} from '@lumo/shared';
import { ChevronRight, Info } from 'lucide-react';
import { useState } from 'react';
import { Button, Checkbox, Input, Tooltip, Transition } from '@/components';
import { caret } from '@/lib/control';
import { cn } from '@/lib/utils';

type IPropsType = {
	defaultValue?: Permission[];
	onChange?: (next: Permission[]) => void;
	disabled?: boolean;
};

type CellState = 'all' | 'none' | 'some';

const inCatalogOrder = (permissions: Iterable<Permission>): Permission[] => {
	const kept = new Set(permissions);
	return PERMISSION_KEYS.filter((permission) => kept.has(permission));
};

const permissionsIn = (row: PermissionRow): Permission[] =>
	row.cells.flatMap((cell) => cell.roots.flatMap((root) => [root.permission, ...root.children]));

const cellIn = ({ row, group }: { row: PermissionRow; group: PermissionGroup }): Permission[] =>
	row.cells
		.find((cell) => cell.group === group)
		?.roots.flatMap((root) => [root.permission, ...root.children]) ?? [];

const matches = ({ row, query }: { row: PermissionRow; query: string }): boolean => {
	const needle = query.trim().toLowerCase();
	if (needle === '') return true;

	const resource = resourceMetaOf(row.resource);
	if (resource.label.toLowerCase().includes(needle)) return true;
	if (resource.hint.toLowerCase().includes(needle)) return true;

	return permissionsIn(row).some((permission) => {
		const entry = entryOf(permission);
		return entry.label.toLowerCase().includes(needle) || entry.hint.toLowerCase().includes(needle);
	});
};

export const Capabilities = ({ defaultValue, onChange, disabled }: IPropsType) => {
	const [value, setValue] = useState<Permission[]>(defaultValue ?? []);
	const [query, setQuery] = useState('');
	const [expanded, setExpanded] = useState<Permission[]>([]);

	const rows = permissionTree().filter((row) => matches({ row, query }));

	const commit = (next: Permission[]): void => {
		const ordered = inCatalogOrder(next);
		setValue(ordered);
		onChange?.(ordered);
	};

	const isOpen = (permission: Permission): boolean =>
		query.trim() !== '' || expanded.includes(permission);

	const toggleOpen = (permission: Permission): void =>
		setExpanded((current) =>
			current.includes(permission)
				? current.filter((key) => key !== permission)
				: [...current, permission],
		);

	const refinementsOn = (permission: Permission): number =>
		childrenOf(permission).filter((child) => value.includes(child)).length;

	const isOn = (permission: Permission): boolean =>
		value.includes(permission) || childrenOf(permission).some((child) => value.includes(child));

	const stateOf = (permissions: readonly Permission[]): CellState => {
		const on = permissions.filter(isOn).length;

		if (on === 0) return 'none';
		return on === permissions.length ? 'all' : 'some';
	};

	const tallyOf = (permissions: readonly Permission[]): string =>
		`${permissions.filter(isOn).length}/${permissions.length}`;

	const withRefinements = (permission: Permission): Permission[] =>
		childrenOf(permission).flatMap((child) => [child, ...withRefinements(child)]);

	/** Taking a permission takes what refines it; leaving a refinement behind is one click more. */
	const toggle = ({
		permissions,
		checked,
	}: {
		permissions: readonly Permission[];
		checked: boolean;
	}): void => {
		const affected = new Set(
			permissions.flatMap((permission) => [permission, ...withRefinements(permission)]),
		);

		commit(
			checked ? [...value, ...affected] : value.filter((permission) => !affected.has(permission)),
		);
	};

	const heading = ({
		permissions,
		label,
	}: {
		permissions: readonly Permission[];
		label: string;
	}) => {
		const state = stateOf(permissions);

		return (
			<Checkbox
				label={label}
				value={state === 'all'}
				indeterminate={state === 'some'}
				disabled={disabled}
				onChange={(checked) => toggle({ permissions, checked })}
			/>
		);
	};

	const box = ({ permission, child }: { permission: Permission; child?: boolean }) => {
		const entry = entryOf(permission);
		const implied = !value.includes(permission) && isOn(permission);

		return (
			<span
				className="block"
				title={implied ? 'Implied by a permission nested under it' : entry.hint}
			>
				<Checkbox
					label={<span className="whitespace-nowrap">{entry.label}</span>}
					classNames={{ label: child === true ? 'text-[13px]' : undefined }}
					value={isOn(permission)}
					disabled={disabled}
					onChange={(checked) => toggle({ permissions: [permission], checked })}
				/>
			</span>
		);
	};

	return (
		<div className="space-y-2">
			<Input
				type="search"
				aria-label="Search permissions"
				placeholder="Search permissions"
				value={query}
				disabled={disabled}
				onChange={(event) => setQuery(event.target.value)}
				onKeyDown={(event) => {
					if (event.key === 'Enter') event.preventDefault();
				}}
			/>

			{rows.length === 0 ? (
				<p className="rounded-lg border border-border px-3 py-6 text-center text-sm text-muted-foreground">
					Nothing matches “{query}”.
				</p>
			) : (
				<div className="overflow-x-auto rounded-lg border border-border">
					<table className="w-full table-fixed border-collapse text-sm">
						<thead>
							<tr className="border-b border-border align-bottom">
								<th scope="col" className="sticky start-0 z-10 w-56 bg-card px-3 py-2 text-start">
									<div className="flex items-center gap-2">
										{heading({ permissions: PERMISSION_KEYS, label: 'All' })}
										{value.length > 0 && (
											<span className="text-xs tabular-nums text-muted-foreground">
												{tallyOf(PERMISSION_KEYS)}
											</span>
										)}
									</div>
								</th>

								{PERMISSION_GROUPS.map((group) => (
									<th key={group.key} scope="col" className="px-3 py-2 text-start">
										{heading({
											permissions: rows.flatMap((row) => cellIn({ row, group: group.key })),
											label: group.label,
										})}
									</th>
								))}
							</tr>
						</thead>

						<tbody>
							{rows.map((row) => {
								const permissions = permissionsIn(row);
								const resource = resourceMetaOf(row.resource);

								return (
									<tr key={row.resource} className="border-b border-border last:border-b-0">
										<th
											scope="row"
											className="sticky start-0 z-10 bg-card px-3 py-2 text-start align-top font-medium"
										>
											<div className="flex items-center gap-2">
												{heading({ permissions, label: resource.label })}
												<Tooltip content={resource.hint}>
													<button
														type="button"
														aria-label={`About ${resource.label}`}
														className="grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
													>
														<Info aria-hidden="true" className="size-3.5" />
													</button>
												</Tooltip>
											</div>
										</th>

										{row.cells.map((cell) => (
											<td key={cell.group} className="px-3 py-2 align-top">
												{cell.roots.length === 0 ? (
													<span aria-hidden="true" className="text-muted-foreground">
														—
													</span>
												) : (
													<div className="space-y-1">
														{cell.roots.map((root) => {
															const open = isOpen(root.permission);

															return (
																<div key={root.permission}>
																	<div className="flex items-center gap-1">
																		{box({ permission: root.permission })}
																		{root.children.length > 0 && (
																			<Button
																				variant="ghost"
																				size="icon-xs"
																				icon={
																					<ChevronRight
																						aria-hidden="true"
																						className={cn(caret, open && 'rotate-90')}
																					/>
																				}
																				aria-expanded={open}
																				aria-label={`${open ? 'Hide' : 'Show'} what refines ${entryOf(root.permission).label}`}
																				onClick={() => toggleOpen(root.permission)}
																				className={cn(
																					refinementsOn(root.permission) > 0
																						? 'text-foreground'
																						: 'text-muted-foreground',
																				)}
																			/>
																		)}
																	</div>

																	{root.children.length > 0 && (
																		<Transition height={open ? undefined : 0}>
																			<div inert={!open} className="ms-6 space-y-1.5 pt-1">
																				{root.children.map((child) =>
																					box({ permission: child, child: true }),
																				)}
																			</div>
																		</Transition>
																	)}
																</div>
															);
														})}
													</div>
												)}
											</td>
										))}
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
};

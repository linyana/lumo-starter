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
import { ChevronRight, Info, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
	Button,
	Checkbox,
	Input,
	Table,
	Tooltip,
	Transition,
	type TableColumn,
} from '@/components';
import { caret } from '@/lib/control';
import { cn } from '@/lib/utils';

type IPropsType = {
	defaultValue?: Permission[];
	onChange?: (next: Permission[]) => void;
	disabled?: boolean;
	toolbarStart?: ReactNode;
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

export const Capabilities = ({ defaultValue, onChange, disabled, toolbarStart }: IPropsType) => {
	// Read once, by design: a reset reaches this control because `Field` remounts it — the form's
	// epoch for `reset()`, the field's revision for `reset(name)`. Nothing else may move it.
	const [value, setValue] = useState<Permission[]>(defaultValue ?? []);
	const [query, setQuery] = useState('');
	const [expanded, setExpanded] = useState<Permission[]>([]);

	const rows = permissionTree().filter((row) => matches({ row, query }));

	/** What the search left on screen: "All" must never grant what the reader cannot see. */
	const shown = rows.flatMap(permissionsIn);

	const commit = (next: Permission[]): void => {
		const ordered = inCatalogOrder(next);
		setValue(ordered);
		onChange?.(ordered);
	};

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

	const isOn = (permission: Permission): boolean =>
		value.includes(permission) || childrenOf(permission).some((child) => value.includes(child));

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

	const countOn = (permissions: readonly Permission[]): number => permissions.filter(isOn).length;

	const stateOf = (permissions: readonly Permission[]): CellState => {
		const on = countOn(permissions);

		if (on === 0) return 'none';
		return on === permissions.length ? 'all' : 'some';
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

	const renderCell = ({ row, group }: { row: PermissionRow; group: PermissionGroup }) => {
		const cell = row.cells.find((one) => one.group === group);

		if (cell === undefined || cell.roots.length === 0) {
			return (
				<span aria-hidden="true" className="text-muted-foreground">
					—
				</span>
			);
		}

		return (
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
										size="xs"
										icon={
											<ChevronRight aria-hidden="true" className={cn(caret, open && 'rotate-90')} />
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
										{root.children.map((child) => box({ permission: child, child: true }))}
									</div>
								</Transition>
							)}
						</div>
					);
				})}
			</div>
		);
	};

	const columns: TableColumn<PermissionRow>[] = [
		{
			key: 'resource',
			fixed: 'start',
			className: 'align-top',
			header: (
				<div className="flex items-center gap-2">
					{heading({ permissions: shown, label: 'All' })}
				</div>
			),
			cell: (row) => {
				const resource = resourceMetaOf(row.resource);

				return (
					<div className="flex items-center gap-2">
						{heading({ permissions: permissionsIn(row), label: resource.label })}
						<Tooltip content={resource.hint}>
							<Button
								variant="ghost"
								size="xs"
								icon={<Info aria-hidden="true" />}
								aria-label={`About ${resource.label}`}
								className="text-muted-foreground"
							/>
						</Tooltip>
					</div>
				);
			},
		},

		...PERMISSION_GROUPS.map((group) => ({
			key: group.key,
			className: 'align-top',
			header: heading({
				permissions: rows.flatMap((row) => cellIn({ row, group: group.key })),
				label: group.label,
			}),
			cell: (row: PermissionRow) => renderCell({ row, group: group.key }),
		})),
	];

	return (
		<>
			<div className="space-y-4">
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="min-w-0">{toolbarStart}</div>
					<Input
						icon={<Search />}
						className="w-full sm:max-w-xs"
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
				</div>

				<Table
					rows={rows}
					rowKey={(row) => row.resource}
					columns={columns}
					layout="auto"
					hoverable={false}
					empty={<p className="text-sm text-muted-foreground">Nothing matches “{query}”.</p>}
				/>
			</div>
		</>
	);
};

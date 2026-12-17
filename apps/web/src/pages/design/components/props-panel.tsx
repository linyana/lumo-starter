import type { ReactNode } from 'react';
import { Input, Select, Slider, Switch } from '@/components';
import type { Control } from './control';
import { splitList } from './examples/util';

const Row = ({ prop, note, children }: { prop: string; note: string; children: ReactNode }) => (
	<div className="flex items-center gap-3 border-b border-border-soft py-2.5 last:border-b-0">
		<div className="min-w-0 flex-1">
			<p className="font-mono text-xs">{prop}</p>
			<p className="text-[11px] text-muted-foreground">{note}</p>
		</div>
		<div className="shrink-0">{children}</div>
	</div>
);

// A specimen's axes, each offered as what it is: a menu where the component takes one of a few
// words, a switch where it takes a yes or a no, a field where it takes a sentence.
export const ControlRow = ({
	prop,
	control,
	value,
	onChange,
}: {
	prop: string;
	control: Control;
	value: unknown;
	onChange: (next: unknown) => void;
}) => {
	if (control.kind === 'choice') {
		const options = control.options ?? splitList(control.hint);
		const unset = control.unset;
		const values = unset === undefined ? options : [unset, ...options];
		const current = value === undefined ? unset : String(value);

		return (
			<Row prop={prop} note={control.hint}>
				<Select<string>
					size="sm"
					className="w-32"
					ariaLabel={prop}
					searchable={false}
					options={values.map((option) => ({ value: option, label: option }))}
					value={values.includes(current ?? '') ? (current ?? '') : (values[0] ?? '')}
					onChange={(next) => {
						if (next === null) return;
						onChange(next === unset ? undefined : next);
					}}
				/>
			</Row>
		);
	}

	if (control.kind === 'text') {
		return (
			<Row prop={prop} note={control.hint}>
				<div className="w-40">
					<Input
						size="sm"
						value={typeof value === 'string' ? value : ''}
						onChange={(event) => onChange(event.target.value)}
						clearable
					/>
				</div>
			</Row>
		);
	}

	if (control.kind === 'number') {
		const number = typeof value === 'number' ? value : 0;
		return (
			<Row prop={prop} note={`${number} · ${control.hint}`}>
				<div className="w-28">
					<Slider
						value={number}
						min={0}
						max={Math.max(number * 2, 100)}
						onChange={(next) => onChange(typeof next === 'number' ? next : (next[0] ?? 0))}
					/>
				</div>
			</Row>
		);
	}

	return (
		<Row prop={prop} note={control.hint}>
			<Switch aria-label={prop} value={value === true} onChange={(checked) => onChange(checked)} />
		</Row>
	);
};

import { Check, Copy, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button, Input } from '@/components';
import { quickSize, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useCopy } from './clipboard';
import { withAutoChoices } from './demo/choice';
import { Code } from './highlight';
import { ControlRow } from './props-panel';
import type { Control, DemoProps, DemoScenario } from './registry';
import { elementId } from './scenarios';
import { rowsOf, type Row } from './snippet';

const Chip = ({
	active,
	onClick,
	children,
}: {
	active: boolean;
	onClick: () => void;
	children: ReactNode;
}) => (
	<button
		type="button"
		aria-pressed={active}
		onClick={onClick}
		className={cn(
			'min-h-8 rounded-md border px-3 py-1 text-xs font-medium',
			'focus-visible:outline-2 focus-visible:outline-offset-2',
			active
				? 'border-primary bg-primary text-primary-foreground'
				: 'bg-card text-muted-foreground hover:text-foreground',
		)}
	>
		{children}
	</button>
);

const CodeBlock = ({ code }: { code: string }) => {
	const counter = useRef(0);
	const [rows, setRows] = useState<Row[]>(() =>
		rowsOf({ current: [], lines: code.split('\n'), counter }),
	);
	const next = rowsOf({ current: rows, lines: code.split('\n'), counter });
	if (next !== rows) setRows(next);
	const grow = useSpring(quickSize);
	const { status, copy } = useCopy();

	return (
		<div className="overflow-hidden rounded-xl border bg-card">
			<div className="flex items-center justify-between gap-3 border-b border-border-soft bg-muted/40 px-4 py-1.5">
				<span className="font-mono text-xs text-muted-foreground">tsx</span>
				<Button
					variant="ghost"
					size="sm"
					icon={status === 'copied' ? <Check /> : <Copy />}
					onClick={() => void copy(code)}
				>
					Copy code
				</Button>
			</div>
			<div
				role="status"
				className={cn('text-xs text-muted-foreground', status === 'idle' ? 'sr-only' : 'px-4 pt-2')}
			>
				{status === 'copied' && 'Code copied.'}
				{status === 'failed' && 'Could not copy. Select the code to copy it manually.'}
			</div>
			<pre
				aria-label="Example code"
				tabIndex={0}
				className="overflow-x-auto px-4 py-3 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:-outline-offset-2"
			>
				<code className="block">
					<AnimatePresence initial={false}>
						{rows.map((row) => (
							<motion.span
								key={row.id}
								initial={{ height: 0, opacity: 0 }}
								animate={{ height: 'auto', opacity: 1 }}
								exit={{ height: 0, opacity: 0 }}
								transition={grow}
								className="block w-max overflow-y-clip"
							>
								<span className="block min-h-6">
									<Code code={row.text} />
								</span>
							</motion.span>
						))}
					</AnimatePresence>
				</code>
			</pre>
		</div>
	);
};

export const Stage = ({
	name,
	scenarios,
	controls,
	text,
}: {
	name: string;
	scenarios: DemoScenario[];
	controls: Record<string, Control>;
	text?: { title: string; placeholder: string };
}) => {
	const { search, hash } = useLocation();
	const navigate = useNavigate();
	const fromUrl = new URLSearchParams(search).get('example');
	const active = Math.max(
		0,
		scenarios.findIndex((entry) => entry.title === fromUrl),
	);
	const [overrides, setOverrides] = useState<DemoProps[]>(() => scenarios.map(() => ({})));
	const [typed, setTyped] = useState<string[]>(() => scenarios.map(() => ''));
	const scenario = scenarios[active];
	if (scenario === undefined) return null;

	const textValue = typed[active] ?? '';
	const props: DemoProps = {
		...scenario.props,
		...overrides[active],
		...(textValue === '' ? {} : { text: textValue }),
	};
	const fields = Object.entries(withAutoChoices({ controls, props })).filter(
		([, control]) => control.when?.(props) ?? true,
	);
	const hasControls = fields.length > 0 || text !== undefined;
	const code = scenario.code(props);

	const choose = (index: number) => {
		const next = new URLSearchParams(search);
		if (index === 0) next.delete('example');
		else next.set('example', scenarios[index]?.title ?? '');
		const nextHash = hash === `#${elementId({ name, scenario: active })}` ? '' : hash;
		void navigate(
			{ search: next.toString(), hash: nextHash },
			{ replace: true, preventScrollReset: true },
		);
	};

	const setProp = ({ prop, value }: { prop: string; value: unknown }) =>
		setOverrides((current) =>
			current.map((entry, index) => (index === active ? { ...entry, [prop]: value } : entry)),
		);

	const setText = (next: string) =>
		setTyped((current) => current.map((entry, index) => (index === active ? next : entry)));

	const reset = () => {
		setOverrides((current) => current.map((entry, index) => (index === active ? {} : entry)));
		setText('');
	};

	return (
		<>
			<section
				id={elementId({ name, scenario: active })}
				aria-labelledby="examples"
				tabIndex={-1}
				className="@container scroll-mt-6 space-y-3"
			>
				<h2 id="examples" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
					Examples
				</h2>
				{scenarios.length > 1 && (
					<div className="flex flex-wrap gap-2" role="group" aria-label="Choose an example">
						{scenarios.map((entry, index) => (
							<Chip key={entry.title} active={index === active} onClick={() => choose(index)}>
								{entry.title}
							</Chip>
						))}
					</div>
				)}
				<div
					className={cn(
						'grid rounded-xl border bg-card',
						hasControls && '@3xl:grid-cols-[minmax(0,1fr)_17rem]',
					)}
				>
					<div className="flex min-w-0 overflow-x-auto p-4 sm:p-6">
						<div className="flex min-h-48 min-w-0 flex-1 flex-wrap content-center items-center-safe justify-center-safe gap-3">
							{scenario.render({ props })}
						</div>
					</div>
					{hasControls && (
						<div className="min-w-0 space-y-2 rounded-b-xl border-t bg-muted/30 px-4 py-3 @3xl:rounded-s-none @3xl:rounded-e-xl @3xl:border-s @3xl:border-t-0">
							<div className="flex items-center justify-between gap-2">
								<h3 className="text-sm font-medium">Preview controls</h3>
								<Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={reset}>
									Reset
								</Button>
							</div>
							{fields.length > 0 && (
								<div className="border-t border-border-soft">
									{fields.map(([prop, control]) => (
										<ControlRow
											key={prop}
											prop={prop}
											control={control}
											value={props[prop]}
											onChange={(value) => setProp({ prop, value })}
										/>
									))}
								</div>
							)}
							{text !== undefined && (
								<label className="block space-y-1.5">
									<span className="text-xs font-medium">{text.title}</span>
									<Input
										value={textValue}
										placeholder={text.placeholder}
										onChange={(event) => setText(event.target.value)}
										clearable
									/>
								</label>
							)}
						</div>
					)}
				</div>
				{scenarios.length > 1 && (
					<p className="max-w-[64ch] text-sm text-muted-foreground">{scenario.note}</p>
				)}
			</section>

			<section aria-labelledby="usage" className="space-y-3">
				<h2 id="usage" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
					Usage
				</h2>
				<p className="text-sm text-muted-foreground">
					Paste this into the body of a React component and add the imports.
					{hasControls && ' Adjust the preview controls to update the snippet.'}
				</p>
				<CodeBlock code={code} />
			</section>
		</>
	);
};

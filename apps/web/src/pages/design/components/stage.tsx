import { RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Button, Input, Tooltip } from '@/components';
import { quickSize, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';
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
			'h-6 rounded-md px-2 font-mono text-[11px] font-medium transition-colors',
			active
				? 'bg-foreground text-background'
				: 'bg-muted text-muted-foreground hover:text-foreground',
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

	return (
		<div className="overflow-hidden rounded-lg border border-border">
			<div className="flex items-center justify-between border-b border-border-soft bg-card px-3 py-0.5">
				<span className="font-mono text-xs text-muted-foreground">tsx</span>
			</div>
			<pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-6">
				<code className="block">
					<AnimatePresence initial={false}>
						{rows.map((row) => (
							<motion.div
								key={row.id}
								initial={{ height: 0, opacity: 0 }}
								animate={{ height: 'auto', opacity: 1 }}
								exit={{ height: 0, opacity: 0 }}
								transition={grow}
								className="w-max overflow-y-clip"
							>
								<div className="min-h-6">
									<Code code={row.text} />
								</div>
							</motion.div>
						))}
					</AnimatePresence>
				</code>
			</pre>
		</div>
	);
};

/**
 * The component on its page: the scenarios a product writes it as, one at a time. A scenario is
 * a whole case — its trigger, its state, its panel — with the code it stands for beneath it and
 * its own props in the panel beside it.
 *
 * Which scenario is showing lives in the URL (`?example=`), so an overview tile can open the page
 * on the case it drew, and a link to a case can be sent to somebody else.
 */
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
	const [params, setParams] = useSearchParams();
	const fromUrl = params.get('example');
	const active = Math.max(
		0,
		fromUrl === null ? 0 : scenarios.findIndex((entry) => entry.title === fromUrl),
	);
	const [overrides, setOverrides] = useState<DemoProps[]>(() => scenarios.map(() => ({})));
	const [typed, setTyped] = useState<string[]>(() => scenarios.map(() => ''));
	const scenario = scenarios[active];
	if (scenario === undefined) return null;

	const props: DemoProps = useMemo(
		() => ({
			...scenario.props,
			...overrides[active],
			...(typed[active] === undefined || typed[active] === '' ? {} : { text: typed[active] }),
		}),
		[scenario, overrides, active, typed],
	);
	const shaped = useMemo(() => withAutoChoices(controls, props), [controls, props]);
	const code = useMemo(() => scenario.code(props), [scenario, props]);

	const choose = (index: number) => {
		const next = new URLSearchParams(params);
		if (index === 0) next.delete('example');
		else next.set('example', scenarios[index]?.title ?? '');
		setParams(next, { replace: true });
	};

	const setProp = (prop: string, next: unknown) =>
		setOverrides((current) =>
			current.map((entry, index) => (index === active ? { ...entry, [prop]: next } : entry)),
		);

	const setText = (next: string) =>
		setTyped((current) => current.map((entry, index) => (index === active ? next : entry)));

	return (
		<section
			id={elementId({ name, scenario: active })}
			className="scroll-mt-4 overflow-hidden rounded-xl border border-border-soft bg-card"
		>
			<header className="flex flex-wrap items-center gap-2 border-b border-border-soft px-4 py-2">
				<h2 className="shrink-0 text-sm font-semibold">Examples</h2>
				<nav className="flex min-w-0 flex-wrap items-center gap-1" aria-label="Examples">
					{scenarios.map((entry, index) => (
						<Chip key={entry.title} active={index === active} onClick={() => choose(index)}>
							{entry.title}
						</Chip>
					))}
				</nav>
				<span className="ms-auto">
					<Tooltip content="Reset the switches">
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Reset the switches"
							icon={<RotateCcw />}
							className="text-muted-foreground"
							onClick={() => {
								setOverrides((current) =>
									current.map((entry, index) => (index === active ? {} : entry)),
								);
								setTyped((current) =>
									current.map((entry, index) => (index === active ? '' : entry)),
								);
							}}
						/>
					</Tooltip>
				</span>
			</header>

			<div className="flex flex-wrap items-baseline gap-x-2 px-4 pt-3">
				<h3 className="text-sm font-semibold">{scenario.title}</h3>
				<p className="text-xs text-muted-foreground">{scenario.note}</p>
			</div>

			<div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
				<div className="min-w-0 space-y-3">
					<div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-layout-content/60 px-6 py-8">
						{scenario.render({ props })}
					</div>
					<CodeBlock code={code} />
				</div>
				<div className="space-y-3">
					<p className="text-xs font-medium">{name} props</p>
					{Object.keys(controls).length === 0 ? (
						<p className="rounded-lg border border-border-soft bg-card px-3 py-2 text-sm text-muted-foreground">
							No props of its own: what it shows comes from the page around it.
						</p>
					) : (
						<div className="divide-y divide-border-soft rounded-lg border border-border-soft bg-card px-3">
							{Object.entries(shaped).map(([prop, control]) => (
								<ControlRow
									key={prop}
									prop={prop}
									control={control}
									value={props[prop]}
									onChange={(next) => setProp(prop, next)}
								/>
							))}
						</div>
					)}
					{text !== undefined && (
						<label className="block space-y-1.5">
							<span className="text-xs font-medium">{text.title}</span>
							<Input
								value={typed[active] ?? ''}
								placeholder={text.placeholder}
								onChange={(event) => setText(event.target.value)}
								clearable
							/>
						</label>
					)}
				</div>
			</div>
		</section>
	);
};

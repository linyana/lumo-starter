import { Check, CodeXml, Copy, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Button, Collapsible, Field, Input, Tooltip } from '@/components';
import { quickSize, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useCopy } from './clipboard';
import { withAutoChoices } from './examples/choice';
import { Code } from './highlight';
import { ControlRow } from './props-panel';
import type { ComponentEntry, DemoProps, DemoScenario } from './registry';
import { elementId, scenariosOf } from './scenarios';
import { rowsOf, type Row } from './snippet';

function LiveCode({ code }: { code: string }) {
	const counter = useRef(0);
	const [rows, setRows] = useState<Row[]>(() =>
		rowsOf({ current: [], lines: code.split('\n'), counter }),
	);
	const next = rowsOf({ current: rows, lines: code.split('\n'), counter });
	if (next !== rows) setRows(next);
	const grow = useSpring(quickSize);

	return (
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
					<span className="block min-h-5">
						<Code code={row.text} />
					</span>
				</motion.span>
			))}
		</AnimatePresence>
	);
}

function ExampleSource({ code, live }: { code: string; live: boolean }) {
	const { status, copy } = useCopy();

	return (
		<div className="border-t border-border-soft">
			<Collapsible
				title={
					<span className="flex items-center gap-2">
						<CodeXml aria-hidden="true" />
						Code
					</span>
				}
				className="px-4 sm:px-5"
			>
				<div className="px-4 pt-1 pb-4 sm:px-5">
					<div className="min-w-0 rounded-lg bg-muted/45">
						<div className="grid grid-cols-[minmax(0,1fr)_auto] items-start">
							<div className="col-start-2 row-start-1 me-2 mt-2">
								<Tooltip content={status === 'copied' ? 'Copied' : 'Copy code'}>
									<Button
										variant="ghost"
										size="icon-sm"
										aria-label="Copy code"
										icon={status === 'copied' ? <Check /> : <Copy />}
										onClick={() => void copy(code)}
									/>
								</Tooltip>
							</div>
							<pre
								aria-label="Example code"
								tabIndex={0}
								className="col-start-1 row-start-1 overflow-x-auto px-3 py-3 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2"
							>
								<code className="block">
									{live ? <LiveCode code={code} /> : <Code code={code} />}
								</code>
							</pre>
						</div>
						<p
							role="status"
							className={cn(
								'text-xs text-muted-foreground',
								status === 'failed' ? 'px-3 pb-3' : 'sr-only',
							)}
						>
							{status === 'copied' && 'Code copied.'}
							{status === 'failed' && 'Could not copy. Select the code to copy it manually.'}
						</p>
					</div>
				</div>
			</Collapsible>
		</div>
	);
}

function ExampleCard({
	id,
	heading,
	children,
	controls,
	code,
}: {
	id: string;
	heading?: { title: string; note: string };
	children: ReactNode;
	controls?: ReactNode;
	code: string;
}) {
	const headingId = heading === undefined ? undefined : `${id}-title`;

	return (
		<article
			id={id}
			tabIndex={-1}
			aria-labelledby={headingId}
			className="min-w-0 scroll-mt-6 rounded-xl border bg-card [--surface:var(--card)]"
		>
			{heading !== undefined && (
				<div className="border-b border-border-soft px-4 py-3 sm:px-5">
					<h3 id={headingId} className="text-sm font-semibold">
						{heading.title}
					</h3>
					<p className="mt-0.5 max-w-[64ch] text-sm text-muted-foreground">{heading.note}</p>
				</div>
			)}
			<div className={cn('grid min-w-0', controls && '@3xl:grid-cols-[minmax(0,1fr)_17rem]')}>
				<div className="flex min-w-0 overflow-x-auto p-4 sm:px-5 sm:py-6">
					<div
						className={cn(
							'flex min-w-0 flex-1 flex-wrap content-center items-center-safe justify-center-safe gap-3',
							heading === undefined ? 'min-h-36' : 'min-h-20',
						)}
					>
						{children}
					</div>
				</div>
				{controls}
			</div>
			<ExampleSource code={code} live={controls !== undefined} />
		</article>
	);
}

function Playground({
	id,
	scenario,
	demo,
}: {
	id: string;
	scenario: DemoScenario;
	demo: ComponentEntry['demo'];
}) {
	const [overrides, setOverrides] = useState<DemoProps>({});
	const [textValue, setText] = useState('');
	const { controls, text } = demo;
	const props: DemoProps = {
		...scenario.props,
		...overrides,
		...(textValue === '' ? {} : { text: textValue }),
	};
	const fields = Object.entries(withAutoChoices({ controls, props })).filter(
		([prop, control]) => prop !== 'size' && (control.when?.(props) ?? true),
	);
	const hasControls = fields.length > 0 || text !== undefined;

	return (
		<ExampleCard
			id={id}
			code={scenario.code(props)}
			controls={
				hasControls ? (
					<div className="min-w-0 space-y-2 border-t border-border-soft bg-muted/30 px-4 py-3 @3xl:border-s @3xl:border-t-0">
						<div className="flex items-center justify-between gap-2">
							<p className="text-sm font-medium">Preview controls</p>
							<Button
								variant="ghost"
								size="sm"
								icon={<RotateCcw />}
								onClick={() => {
									setOverrides({});
									setText('');
								}}
							>
								Reset
							</Button>
						</div>
						{fields.length > 0 && (
							<div className="border-t border-border-soft">
								{fields.map(([prop, control]) => (
									<ControlRow
										key={prop}
										prop={control.label ?? prop}
										control={control}
										value={props[prop]}
										onChange={(value) => setOverrides((current) => ({ ...current, [prop]: value }))}
									/>
								))}
							</div>
						)}
						{text !== undefined && (
							<Field label={text.title} classNames={{ label: 'text-xs' }}>
								<Input
									value={textValue}
									placeholder={text.placeholder}
									onChange={(event) => setText(event.target.value)}
									clearable
								/>
							</Field>
						)}
					</div>
				) : undefined
			}
		>
			<scenario.Preview props={props} />
		</ExampleCard>
	);
}

export function Stage({ entry }: { entry: ComponentEntry }) {
	const { name, demo, examples } = entry;
	const [playground, ...scenarios] = scenariosOf(entry);
	const { hash, search } = useLocation();

	useEffect(() => {
		if (hash) return;
		const title = new URLSearchParams(search).get('example');
		const index = scenariosOf(entry).findIndex((scenario) => scenario.title === title);
		if (index < 0) return;
		const card = document.getElementById(elementId({ name: entry.name, scenario: index }));
		card?.focus({ preventScroll: true });
		card?.scrollIntoView({ block: 'start' });
	}, [entry, hash, search]);

	return (
		<>
			<section
				id="playground"
				aria-label="Playground"
				tabIndex={-1}
				className="@container scroll-mt-6"
			>
				<Playground id={elementId({ name, scenario: 0 })} demo={demo} scenario={playground} />
			</section>
			<section aria-labelledby="examples" className="space-y-4">
				<div className="space-y-1">
					<h2 id="examples" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
						Examples
					</h2>
					<p className="text-sm text-muted-foreground">
						Try common variants and usage patterns, then open the code beneath each preview.
					</p>
				</div>
				{examples.map(({ id, title, description, Preview, code }) => (
					<ExampleCard key={id} id={id} heading={{ title, note: description }} code={code}>
						<Preview />
					</ExampleCard>
				))}
				{scenarios.map(({ title, note, Preview, props, code }, index) => {
					const id = elementId({ name, scenario: index + 1 });
					return (
						<ExampleCard key={id} id={id} heading={{ title, note }} code={code(props)}>
							<Preview props={props} />
						</ExampleCard>
					);
				})}
			</section>
		</>
	);
}

import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge, Button } from '@/components';
import {
	COLOR,
	COLOR_TOKENS,
	EMPHASIS,
	SIZE,
	STANDARD,
	STATE,
	STATE_ATTR,
	STRENGTH,
} from '@/lib/control';
import { DesignDocBody } from '../doc-body';
import { DesignIntro } from '../intro';
import { DesignShell } from '../shell';
import {
	AliasExample,
	IntentExample,
	SizeExample,
	StateExample,
	StrengthExample,
} from './examples';

const axes = [
	{ name: 'size', values: SIZE, meaning: 'The scale of a component.' },
	{ name: 'emphasis', values: EMPHASIS, meaning: 'How much visual weight it carries.' },
	{ name: 'color', values: COLOR, meaning: 'What the color communicates.' },
	{ name: 'strength', values: STRENGTH, meaning: 'A relative treatment of the same token.' },
	{ name: 'state', values: STATE, meaning: 'What the user or the component is doing.' },
] as const;

const stateSelectors = { hover: ':hover', focus: ':focus-visible', ...STATE_ATTR };

function InlineCode({ children }: { children: ReactNode }) {
	return <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">{children}</code>;
}

function Reference({ label, children }: { label: string; children: ReactNode }) {
	return (
		<details className="group rounded-lg border bg-card">
			<summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
				{label}
				<ChevronDown
					aria-hidden="true"
					className="size-4 shrink-0 text-muted-foreground group-open:rotate-180"
				/>
			</summary>
			<div className="border-t px-4 py-3">{children}</div>
		</details>
	);
}

function AxisReference() {
	return (
		<dl className="divide-y divide-border-soft text-sm">
			{axes.map(({ name, values, meaning }) => (
				<div key={name} className="space-y-2 py-3 first:pt-0 last:pb-0">
					<dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
						<InlineCode>{name}</InlineCode>
						<span className="text-muted-foreground">{meaning}</span>
					</dt>
					<dd className="flex flex-wrap gap-1.5">
						{values.map((value) => (
							<InlineCode key={value}>{value}</InlineCode>
						))}
					</dd>
				</div>
			))}
		</dl>
	);
}

function ColorReference() {
	return (
		<div
			role="region"
			aria-label="Color token mappings"
			tabIndex={0}
			className="overflow-x-auto focus-visible:outline-2"
		>
			<table className="w-full text-start text-sm">
				<thead className="text-xs text-muted-foreground">
					<tr>
						{['Color', '--intent', '--intent-solid', '--intent-on', '--intent-border'].map(
							(label) => (
								<th key={label} scope="col" className="py-2 pe-4 text-start font-medium last:pe-0">
									{label}
								</th>
							),
						)}
					</tr>
				</thead>
				<tbody>
					{COLOR.map((color) => (
						<tr key={color} className="border-t border-border-soft">
							<th scope="row" className="py-2 pe-4 text-start font-medium">
								{color}
							</th>
							{Object.entries(COLOR_TOKENS[color]).map(([role, token]) => (
								<td key={role} className="py-2 pe-4 last:pe-0">
									<code className="font-mono text-xs text-muted-foreground">{token}</code>
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

const statuses = {
	neutral: 'Draft',
	primary: 'Featured',
	success: 'Ready',
	warning: 'Needs review',
	info: 'In progress',
	destructive: 'Failed',
} as const satisfies Record<(typeof COLOR)[number], string>;

const chapters: { id: string; label: string; description: string; content: ReactNode }[] = [
	{
		id: 'five-axes',
		label: 'Five axes',
		description:
			'Change the color and emphasis independently. The label stays the same, so you can see which change affects meaning and which affects visual weight.',
		content: (
			<>
				<IntentExample />
				<div className="space-y-3">
					<h3 className="text-sm font-semibold">One action, four sizes</h3>
					<SizeExample />
				</div>
				<Reference label="All axes and values">
					<AxisReference />
				</Reference>
			</>
		),
	},
	{
		id: 'standard-values',
		label: 'Standard values',
		description:
			'Components that accept shadcn-style values keep familiar names. On Button, default and md are the same size; check each component for the values it supports.',
		content: (
			<>
				<div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-xl border bg-card p-4">
					{(['default', 'md'] as const).map((size) => (
						<figure key={size} className="space-y-2 text-center">
							<Button size={size} variant="outline">
								Save changes
							</Button>
							<figcaption>
								<InlineCode>{`size="${size}"`}</InlineCode>
							</figcaption>
						</figure>
					))}
				</div>
				<Reference label="Shared compatibility names">
					<dl className="space-y-3">
						{Object.entries(STANDARD).map(([prop, values]) => (
							<div key={prop} className="space-y-2">
								<dt className="text-sm font-medium">{prop}</dt>
								<dd className="flex flex-wrap gap-1.5">
									{values.map((value) => (
										<InlineCode key={value}>{value}</InlineCode>
									))}
								</dd>
							</div>
						))}
					</dl>
				</Reference>
			</>
		),
	},
	{
		id: 'color',
		label: 'Color',
		description:
			'These badges use the same outline style. Choose a color that matches the meaning, and keep the text label so color is not the only cue.',
		content: (
			<>
				<ul className="grid grid-cols-2 gap-4 rounded-xl border bg-card p-4 sm:grid-cols-3">
					{COLOR.map((color) => (
						<li key={color} className="space-y-1.5">
							<Badge color={color} variant="outline">
								{statuses[color]}
							</Badge>
							<p className="font-mono text-xs text-muted-foreground">{color}</p>
						</li>
					))}
				</ul>
				<Reference label="Color token mappings">
					<ColorReference />
				</Reference>
			</>
		),
	},
	{
		id: 'domain-words',
		label: 'Domain words',
		description:
			'Product language can differ from the palette. Map a product word to a shared color before passing it to a component.',
		content: <AliasExample />,
	},
	{
		id: 'state',
		label: 'State',
		description:
			'Try the controls to see which states come from interaction and which come from component props.',
		content: (
			<>
				<StateExample />
				<Reference label="CSS state selectors">
					<dl className="divide-y divide-border-soft text-sm">
						{STATE.map((state) => (
							<div key={state} className="flex flex-wrap items-center justify-between gap-2 py-2">
								<dt>{state}</dt>
								<dd>
									<InlineCode>{stateSelectors[state]}</InlineCode>
								</dd>
							</div>
						))}
					</dl>
				</Reference>
			</>
		),
	},
	{
		id: 'strength',
		label: 'Strength',
		description:
			'Compare the same destructive color on two surfaces. The soft token mixes with the surface behind it instead of choosing another hue.',
		content: (
			<>
				<StrengthExample />
				<p className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
					<InlineCode>--destructive-soft</InlineCode> uses{' '}
					<code className="font-mono text-xs wrap-anywhere">
						color-mix(in oklab, var(--destructive) 54%, transparent)
					</code>
					.
				</p>
			</>
		),
	},
];

export const DesignConceptsPage = () => (
	<DesignShell>
		<DesignIntro
			title="Concepts"
			description="See how shared design rules change what a component communicates and how it responds."
		/>
		<DesignDocBody sections={chapters}>
			{chapters.map(({ id, label, description, content }) => (
				<section
					key={id}
					aria-labelledby={id}
					className="space-y-4 border-b pb-8 last:border-0 last:pb-0"
				>
					<h2 id={id} tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
						{label}
					</h2>
					<p className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
						{description}
					</p>
					{content}
				</section>
			))}
		</DesignDocBody>
	</DesignShell>
);

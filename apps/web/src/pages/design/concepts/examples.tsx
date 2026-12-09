import { useId, useState } from 'react';
import { Badge, Button, Input, Select, Switch, Toggle, type ButtonSize } from '@/components';
import {
	COLOR,
	COLOR_ALIAS,
	COLOR_TOKENS,
	EMPHASIS,
	SIZE,
	type Color,
	type Emphasis,
} from '@/lib/control';

const buttonSizes = SIZE.filter((size) => size !== 'xl') satisfies readonly ButtonSize[];
const colorOptions = COLOR.map((value) => ({ value, label: value }));
const emphasisOptions = EMPHASIS.map((value) => ({ value, label: value }));
const visibilityOptions = [
	{ value: 'team', label: 'Team only' },
	{ value: 'public', label: 'Public' },
];
const intentRoles = [
	{ key: 'color', variable: '--intent', label: 'Ink' },
	{ key: 'solid', variable: '--intent-solid', label: 'Fill' },
	{ key: 'on', variable: '--intent-on', label: 'Text on fill' },
	{ key: 'border', variable: '--intent-border', label: 'Border' },
] as const;

export function IntentExample() {
	const [color, setColor] = useState<Color>('success');
	const [variant, setVariant] = useState<Emphasis>('solid');
	const tokens = COLOR_TOKENS[color];

	return (
		<div className="overflow-hidden rounded-xl border bg-card">
			<div className="grid sm:grid-cols-[minmax(0,1fr)_13rem]">
				<div className="grid min-h-32 place-items-center p-5 sm:min-h-44">
					<Badge color={color} variant={variant}>
						Ready
					</Badge>
				</div>
				<div className="space-y-3 border-t bg-muted/30 p-4 sm:border-s sm:border-t-0">
					<div className="space-y-1.5">
						<p className="text-xs font-medium">Color</p>
						<Select<Color>
							ariaLabel="Color"
							searchable={false}
							size="sm"
							options={colorOptions}
							value={color}
							onChange={(next) => next !== null && setColor(next)}
						/>
					</div>
					<div className="space-y-1.5">
						<p className="text-xs font-medium">Emphasis</p>
						<Select<Emphasis>
							ariaLabel="Emphasis"
							searchable={false}
							size="sm"
							options={emphasisOptions}
							value={variant}
							onChange={(next) => next !== null && setVariant(next)}
						/>
					</div>
				</div>
			</div>
			<pre className="border-t bg-muted/30 px-4 py-3 font-mono text-xs wrap-anywhere whitespace-pre-wrap">
				<code>{`<Badge color="${color}" variant="${variant}">Ready</Badge>`}</code>
			</pre>
			<dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t px-4 py-3 lg:grid-cols-4">
				{intentRoles.map(({ key, label, variable }) => (
					<div key={key} className="min-w-0 space-y-1">
						<dt className="flex items-center gap-2 text-xs font-medium">
							<span
								aria-hidden="true"
								className="size-3 shrink-0 rounded-full border"
								style={{ backgroundColor: `var(${tokens[key]})` }}
							/>
							{label}
						</dt>
						<dd className="font-mono text-xs wrap-anywhere text-muted-foreground">
							{tokens[key]}
							<span className="sr-only"> supplies {variable}</span>
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

export function SizeExample() {
	return (
		<div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-xl border bg-card p-4">
			{buttonSizes.map((size) => (
				<figure key={size} className="space-y-2 text-center">
					<Button size={size} variant="outline">
						Save
					</Button>
					<figcaption className="font-mono text-xs text-muted-foreground">{size}</figcaption>
				</figure>
			))}
		</div>
	);
}

export function AliasExample() {
	return (
		<dl className="divide-y divide-border-soft rounded-xl border bg-card px-4">
			{Object.entries(COLOR_ALIAS).map(([alias, color]) => (
				<div key={alias} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
					<dt className="w-18 font-mono text-xs">{alias}</dt>
					<dd>
						<Badge color={color} variant="outline">
							{color}
						</Badge>
					</dd>
				</div>
			))}
		</dl>
	);
}

export function StateExample() {
	const emailId = useId();
	const [email, setEmail] = useState('');
	const [checked, setChecked] = useState(false);
	const [loading, setLoading] = useState(false);
	const [invalid, setInvalid] = useState(false);
	const showInvalid = checked && invalid;

	return (
		<div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
			<div className="space-y-3 bg-card p-4">
				<h3 className="text-sm font-medium">Hover, focus, press</h3>
				<Toggle variant="outline" size="sm">
					Pin item
				</Toggle>
				<p className="text-xs text-muted-foreground">
					Hover or Tab to it, then activate it to toggle the pressed state.
				</p>
			</div>
			<div className="space-y-3 bg-card p-4">
				<h3 className="text-sm font-medium">Open and selected</h3>
				<Select
					ariaLabel="Visibility"
					searchable={false}
					size="sm"
					options={visibilityOptions}
					defaultValue="team"
				/>
				<p className="text-xs text-muted-foreground">Open the menu to see the current selection.</p>
			</div>
			<div className="space-y-3 bg-card p-4">
				<label htmlFor={emailId} className="block text-sm font-medium">
					Invalid input
				</label>
				<Input
					id={emailId}
					size="sm"
					type="email"
					value={email}
					invalid={showInvalid}
					placeholder="name@example.com"
					aria-describedby={`${emailId}-hint`}
					onBlur={(event) => {
						setChecked(true);
						setInvalid(!event.currentTarget.validity.valid);
					}}
					onChange={(event) => {
						setEmail(event.target.value);
						setInvalid(!event.target.validity.valid);
					}}
				/>
				<p id={`${emailId}-hint`} className="text-xs text-muted-foreground">
					{showInvalid
						? 'Enter a valid email address.'
						: 'Type an incomplete address, then leave the field.'}
				</p>
			</div>
			<div className="space-y-3 bg-card p-4">
				<h3 className="text-sm font-medium">Loading and disabled</h3>
				<div className="flex flex-wrap items-center gap-2">
					<Button size="sm" loading={loading}>
						Save
					</Button>
					<Button size="sm" variant="outline" disabled>
						Unavailable
					</Button>
				</div>
				<Switch label="Show loading" value={loading} onChange={setLoading} />
			</div>
		</div>
	);
}

export function StrengthExample() {
	return (
		<div className="overflow-hidden rounded-xl border">
			{(['bg-background', 'bg-muted'] as const).map((surface, index) => (
				<div key={surface} className={`flex flex-wrap items-center gap-4 p-4 ${surface}`}>
					<p className="w-28 text-sm font-medium">{index === 0 ? 'Background' : 'Muted surface'}</p>
					<div className="flex flex-wrap gap-5">
						{(['--destructive-soft', '--destructive'] as const).map((token) => (
							<figure key={token} className="w-36 space-y-1.5">
								<div
									aria-hidden="true"
									className="h-8 rounded-md border"
									style={{ backgroundColor: `var(${token})` }}
								/>
								<figcaption className="font-mono text-xs text-muted-foreground">{token}</figcaption>
							</figure>
						))}
					</div>
				</div>
			))}
		</div>
	);
}

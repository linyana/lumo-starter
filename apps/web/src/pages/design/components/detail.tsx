import { Link, useParams } from 'react-router';
import { Table, type TableColumn } from '@/components';
import { DesignDocBody } from '../doc-body';
import { DesignIntro } from '../intro';
import { DesignShell } from '../shell';
import { TokenList } from '../tokens/list';
import { ResetOverrides } from '../tokens/reset-button';
import { docOf, type ComponentDoc, type PropDoc } from './manifest';
import { entryOf } from './registry';
import { scenariosOf } from './scenarios';
import { Stage } from './stage';

const overviewHref = '/design/components';
const parent = { label: 'Components', href: overviewHref };
const sections = [
	{ id: 'examples', label: 'Examples' },
	{ id: 'usage', label: 'Usage' },
	{ id: 'props', label: 'Props' },
	{ id: 'tokens', label: 'Tokens' },
] as const;

const propColumns: TableColumn<PropDoc>[] = [
	{
		key: 'prop',
		header: 'Prop',
		width: '30%',
		className: 'align-top whitespace-normal wrap-anywhere',
		cell: (prop) => (
			<>
				<code className="font-mono text-xs">{prop.name}</code>
				{!prop.optional && (
					<>
						<span aria-hidden="true" className="ms-1 text-destructive">
							*
						</span>
						<span className="sr-only"> (required)</span>
					</>
				)}
			</>
		),
	},
	{
		key: 'type',
		header: 'Type',
		width: '35%',
		className: 'align-top whitespace-normal wrap-anywhere',
		cell: (prop) => <code className="font-mono text-xs text-muted-foreground">{prop.type}</code>,
	},
	{
		key: 'description',
		header: 'Description',
		className:
			'align-top whitespace-normal text-xs leading-relaxed wrap-anywhere text-muted-foreground',
		cell: (prop) => prop.description ?? '—',
	},
];

function PropsTable({ props }: { props: PropDoc[] }) {
	if (props.length === 0) {
		return <p className="text-sm text-muted-foreground">No component-specific props.</p>;
	}

	return (
		<div role="region" aria-labelledby="props">
			<Table
				rows={props}
				rowKey={(prop) => prop.name}
				columns={propColumns}
				variant="outlined"
				size="sm"
				layout="fixed"
				hoverable={false}
				className="rounded-xl"
			/>
		</div>
	);
}

function Tokens({ doc }: { doc: ComponentDoc }) {
	const shared = doc.sharedTokens.filter((token) => !doc.tokens.includes(token));

	if (doc.tokens.length === 0 && shared.length === 0) {
		return <p className="text-sm text-muted-foreground">This component has no token references.</p>;
	}

	return (
		<div className="divide-y divide-border-soft rounded-xl border bg-card">
			{doc.tokens.length > 0 && (
				<div className="space-y-1.5 px-4 py-3">
					<h3 className="text-sm font-medium">Component tokens</h3>
					<TokenList tokens={doc.tokens} />
				</div>
			)}
			{shared.length > 0 && (
				<div className="space-y-1.5 px-4 py-3">
					<h3 className="text-sm font-medium">Shared interaction tokens</h3>
					<TokenList tokens={shared} />
				</div>
			)}
		</div>
	);
}

export const DesignComponentPage = () => {
	const { name = '' } = useParams();
	const doc = docOf(name);
	const entry = entryOf(name);

	return (
		<DesignShell>
			<DesignIntro
				title={doc?.name ?? (name || 'Component not found')}
				description={
					doc === undefined ? undefined : <code className="font-mono">src/{doc.path}</code>
				}
				parent={parent}
			/>
			{doc === undefined || entry === undefined ? (
				<div className="space-y-2 text-sm">
					<p className="text-muted-foreground">
						There is no component documentation at this address.
					</p>
					<Link to={overviewHref} className="underline underline-offset-4">
						Browse components
					</Link>
				</div>
			) : (
				<DesignDocBody sections={sections}>
					<article key={doc.name} className="space-y-9">
						<Stage
							name={doc.name}
							scenarios={scenariosOf(entry.demo)}
							controls={entry.demo.controls}
							text={entry.demo.text}
						/>

						<section aria-labelledby="props" className="space-y-3">
							<h2 id="props" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
								Props
							</h2>
							<PropsTable props={doc.props} />
						</section>

						<section aria-labelledby="tokens" className="space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h2 id="tokens" tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
									Tokens
								</h2>
								<ResetOverrides />
							</div>
							{(doc.tokens.length > 0 || doc.sharedTokens.length > 0) && (
								<p className="text-sm text-muted-foreground">
									Select a token to inspect its value and edit it where supported.
								</p>
							)}
							<Tokens doc={doc} />
						</section>
					</article>
				</DesignDocBody>
			)}
		</DesignShell>
	);
};

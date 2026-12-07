import { useParams } from 'react-router';
import { Card } from '@/components';
import { DesignShell } from '../shell';
import { TokenList } from '../tokens/list';
import { docOf } from './manifest';
import { entryOf } from './registry';
import { scenariosOf } from './scenarios';
import { Stage } from './stage';

const PropsTable = ({ name }: { name: string }) => {
	const doc = docOf(name);
	if (doc === undefined) return null;

	if (doc.props.length === 0) {
		return (
			<p className="text-sm text-muted-foreground">
				No props of its own: everything is passed through to the parts or the native element.
			</p>
		);
	}

	return (
		<div className="overflow-x-auto">
			<table className="w-full text-left text-sm">
				<thead className="text-xs text-muted-foreground">
					<tr>
						<th className="py-1.5 pe-4 font-medium">Prop</th>
						<th className="py-1.5 pe-4 font-medium">Type</th>
						<th className="py-1.5 font-medium">Note</th>
					</tr>
				</thead>
				<tbody>
					{doc.props.map((prop) => (
						<tr key={prop.name} className="border-t border-border-soft align-top">
							<td className="py-1.5 pe-4 whitespace-nowrap">
								<code className="font-mono text-xs">{prop.name}</code>
								{!prop.optional && <span className="ms-1 text-destructive">*</span>}
							</td>
							<td className="py-1.5 pe-4">
								<code className="font-mono text-xs text-muted-foreground">{prop.type}</code>
							</td>
							<td className="py-1.5 text-xs text-muted-foreground">{prop.description ?? '—'}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

const Tokens = ({ name }: { name: string }) => {
	const doc = docOf(name);
	if (doc === undefined) return null;

	const shared = doc.sharedTokens.filter((token) => !doc.tokens.includes(token));

	if (doc.tokens.length === 0 && shared.length === 0) {
		return <p className="text-sm text-muted-foreground">No token references.</p>;
	}

	return (
		<div className="space-y-4">
			{doc.tokens.length > 0 && (
				<div>
					<p className="mb-1.5 text-xs text-muted-foreground">Declared in the component</p>
					<TokenList tokens={doc.tokens} />
				</div>
			)}
			{shared.length > 0 && (
				<div>
					<p className="mb-1.5 text-xs text-muted-foreground">
						From the shared interaction layer <code className="font-mono">lib/control</code>
					</p>
					<TokenList tokens={shared} />
				</div>
			)}
		</div>
	);
};

export const DesignComponentPage = () => {
	const { name = '' } = useParams();
	const doc = docOf(name);
	const entry = entryOf(name);

	return (
		<DesignShell
			title={doc?.name ?? name}
			description={doc === undefined ? undefined : <code className="font-mono">src/{doc.path}</code>}
			parent={{ label: 'Components', href: '/design/components' }}
		>
			{doc === undefined || entry === undefined ? (
				<p className="text-sm text-muted-foreground">
					<code className="font-mono">{name}</code> has no page. The specimen comes from{' '}
					<code className="font-mono">components/demo/{name}.tsx</code>, and the props from the
					manifest — run <code className="font-mono">pnpm --filter @lumo/web design:manifest</code>.
				</p>
			) : (
				<div key={name} className="space-y-3">
					<Stage
						name={doc.name}
						scenarios={scenariosOf(entry.demo)}
						controls={entry.demo.controls}
						text={entry.demo.text}
					/>

					<div className="grid items-start gap-3 xl:grid-cols-2">
						<Card
							title="Props"
							description="Read off the source. The switches above are the props this demo can be given."
						>
							<PropsTable name={doc.name} />
						</Card>

						<Card
							title="Tokens"
							description="Click a row to change the value; it applies immediately and can be reset to the source value."
						>
							<Tokens name={doc.name} />
						</Card>
					</div>
				</div>
			)}
		</DesignShell>
	);
};

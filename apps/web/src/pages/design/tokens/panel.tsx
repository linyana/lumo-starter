import { DesignDocBody } from '../doc-body';
import { useTokenEditor } from './context';
import { editTargetOf, inheritedFromLight, isLive, tokenGroups } from './model';
import { TokenRow } from './token-row';

const groups = tokenGroups();

export const TokenPanel = ({ query = '' }: { query?: string }) => {
	const editor = useTokenEditor();
	const needle = query.trim().toLowerCase();

	const visible = groups
		.map((group) => ({
			...group,
			id: `token-${group.key}`,
			tokens: group.tokens.filter((token) => token.name.toLowerCase().includes(needle)),
		}))
		.filter((group) => group.tokens.length > 0);

	const tokens = visible.flatMap((group) => group.tokens);
	const inherited = tokens.filter((token) =>
		inheritedFromLight({ token, theme: editor.theme }),
	).length;
	const editable = tokens.filter((token) => isLive(editTargetOf(token.name))).length;

	if (visible.length === 0) {
		return (
			<p role="status" className="text-sm text-muted-foreground">
				No matching tokens. Try a different filter.
			</p>
		);
	}

	return (
		<DesignDocBody sections={visible}>
			<p className="text-sm text-muted-foreground">
				{tokens.length} tokens, parsed straight out of{' '}
				<code className="font-mono text-xs">styles/index.css</code> — no second copy in TS. Theme:
				&nbsp;{editor.theme}; {editable} react to edits, the rest are build-time aliases
				{inherited > 0 && `, ${inherited} have no dark override and inherit the light value`}. Click
				any row to change it.
			</p>

				{visible.map(({ id, label, note, tokens: groupTokens }) => (
				<section key={id} aria-labelledby={id} className="space-y-3">
					<h2 id={id} tabIndex={-1} className="scroll-mt-6 text-lg font-semibold">
						{label}
					</h2>
					{note !== undefined && <p className="text-sm text-muted-foreground">{note}</p>}

					<ul className="divide-y divide-border-soft rounded-xl border bg-card px-3 py-1">
						{groupTokens.map((token) => (
							<li key={token.name}>
								<TokenRow name={token.name} />
							</li>
						))}
					</ul>
				</section>
			))}
		</DesignDocBody>
	);
};

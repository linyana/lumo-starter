import { Fragment, type ReactNode } from 'react';

/**
 * Enough colour to tell a tag from a prop from a string in a snippet of JSX — a document
 * convention, not the theme's: the palette follows light and dark with two custom properties so no
 * stylesheet or highlighter has to carry a second theme.
 */
const ink = {
	comment: 'var(--code-comment)',
	keyword: 'var(--code-keyword)',
	tag: 'var(--code-tag)',
	prop: 'var(--code-prop)',
	string: 'var(--code-string)',
} as const;

type Role = keyof typeof ink;

type Token = { text: string; role?: Role };

const pattern =
	/(\{\/\*[\s\S]*?\*\/\})|(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(<\/?[A-Za-z][\w.:]*)|\b(const|let|export|default|function|return|import|from|useState)\b|([A-Za-z_$][\w$]*)(?==)/g;

function tokensOf(code: string): Token[] {
	const tokens: Token[] = [];
	let at = 0;

	for (const match of code.matchAll(pattern)) {
		const start = match.index;
		if (start > at) tokens.push({ text: code.slice(at, start) });

		const [text, block, line, string, tag, keyword, prop] = match;
		const role: Role | undefined =
			block !== undefined
				? 'comment'
				: line !== undefined
					? 'comment'
					: string !== undefined
						? 'string'
						: tag !== undefined
							? 'tag'
							: keyword !== undefined
								? 'keyword'
								: prop !== undefined
									? 'prop'
									: undefined;

		tokens.push({ text, role });
		at = start + text.length;
	}

	if (at < code.length) tokens.push({ text: code.slice(at) });

	return tokens;
}

export function Code({ code }: { code: string }): ReactNode {
	return (
		<>
			{tokensOf(code).map((token, index) => (
				<Fragment key={index}>
					{token.role === undefined ? (
						token.text
					) : (
						<span style={{ color: ink[token.role] }}>{token.text}</span>
					)}
				</Fragment>
			))}
		</>
	);
}

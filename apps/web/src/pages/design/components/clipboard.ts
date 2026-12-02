import { useCallback, useState } from 'react';

/**
 * The copy a reader expects from a code block: the text goes to the clipboard, and the button
 * says so for a moment. A browser that refuses the clipboard (an insecure origin, a permission
 * denied) leaves the button saying nothing rather than claiming a copy that did not happen.
 */
export const useCopy = (): {
	copied: boolean;
	copy: (text: () => string | Promise<string>) => Promise<void>;
} => {
	const [copied, setCopied] = useState(false);

	const copy = useCallback(async (text: () => string | Promise<string>) => {
		try {
			await navigator.clipboard.writeText(await text());
			setCopied(true);
			setTimeout(() => setCopied(false), 1600);
		} catch {
			setCopied(false);
		}
	}, []);

	return { copied, copy };
};

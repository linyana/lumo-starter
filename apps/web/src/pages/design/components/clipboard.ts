import { useEffect, useState } from 'react';

type CopyStatus = 'idle' | 'copied' | 'failed';

export function useCopy() {
	const [status, setStatus] = useState<CopyStatus>('idle');

	useEffect(() => {
		if (status === 'idle') return;
		const timeout = setTimeout(() => setStatus('idle'), 2400);
		return () => clearTimeout(timeout);
	}, [status]);

	const copy = async (text: string) => {
		setStatus('idle');
		try {
			await navigator.clipboard.writeText(text);
			setStatus('copied');
		} catch {
			setStatus('failed');
		}
	};

	return { status, copy };
}

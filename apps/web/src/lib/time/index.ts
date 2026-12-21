const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const UNITS = [
	['day', 86_400_000],
	['hour', 3_600_000],
	['minute', 60_000],
	['second', 1_000],
] as const;

export const formatDateTime = (value: string | Date): string => new Date(value).toLocaleString();

export const formatRelativeTime = ({
	value,
	now = Date.now(),
}: {
	value: string | Date;
	now?: number;
}): string => {
	const at = value instanceof Date ? value.getTime() : new Date(value).getTime();
	if (!Number.isFinite(at)) return '—';

	const diff = at - now;
	for (const [unit, size] of UNITS) {
		if (Math.abs(diff) >= size) return relative.format(Math.round(diff / size), unit);
	}

	return relative.format(0, 'second');
};

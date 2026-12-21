const BROWSERS = [
	[/Edg\//, 'Edge'],
	[/OPR\//, 'Opera'],
	[/Firefox\//, 'Firefox'],
	[/Chrome\//, 'Chrome'],
	[/Safari\//, 'Safari'],
] as const;

const SYSTEMS = [
	[/iPhone|iPad|iPod/, 'iOS'],
	[/Android/, 'Android'],
	[/Windows/, 'Windows'],
	[/Mac OS X|Macintosh/, 'macOS'],
	[/Linux/, 'Linux'],
] as const;

export const describeUserAgent = ({ userAgent }: { userAgent: string | null }): string => {
	if (userAgent === null || userAgent.trim() === '') return 'Unknown device';

	const browser = BROWSERS.find(([pattern]) => pattern.test(userAgent))?.[1];
	const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1];

	if (browser !== undefined && system !== undefined) return `${browser} on ${system}`;
	return browser ?? system ?? userAgent.slice(0, 40);
};

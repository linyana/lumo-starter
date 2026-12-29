export const hostOf = (url: string | undefined): string | undefined => {
	if (url === undefined) return undefined;
	try {
		return new URL(url).host;
	} catch {
		return url;
	}
};

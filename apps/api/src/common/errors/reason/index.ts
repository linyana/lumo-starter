const MAX_HOPS = 10;

/**
 * Prisma's driver keeps the code on a wrapper whose own message is empty, and Node's DNS
 * fallback chain hides the real reason (`ECONNREFUSED`, `ETIMEDOUT`) one or two `cause` hops
 * down. Walk the chain so a log line names what actually failed.
 */
export const reasonOf = (error: unknown): string => {
	const reasons: string[] = [];
	let current: unknown = error;
	let hops = 0;

	while (current instanceof Error && hops < MAX_HOPS) {
		if (current.message && !reasons.includes(current.message)) reasons.push(current.message);
		if (current instanceof AggregateError) {
			for (const attempt of current.errors) {
				if (attempt instanceof Error && attempt.message && !reasons.includes(attempt.message)) {
					reasons.push(attempt.message);
				}
			}
		}
		current = current.cause;
		hops += 1;
	}

	if (reasons.length > 0) return reasons.join('; ');
	return error instanceof Error ? error.name : String(error);
};

/**
 * A to-one relation comes back typed `T | null`, even where the foreign key is NOT NULL: the query
 * builder cannot see the constraint. The database enforces it, so a null here means the row vanished
 * underneath the query — worth failing loudly on rather than threading a branch through.
 */
export const required = <T>(relation: T | null | undefined): T => {
	if (relation === null || relation === undefined) {
		throw new Error('A relation the schema makes required came back empty');
	}

	return relation;
};

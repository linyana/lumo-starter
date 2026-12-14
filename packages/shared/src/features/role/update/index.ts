import { createRoleSchema } from '../create';

/** Every field optional: a patch says what changed, and nothing it leaves out is rewritten. */
export const updateRoleSchema = createRoleSchema.partial();

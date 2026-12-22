import argon2 from 'argon2';
import { syncAuthorizationCatalog } from '../modules/authorization/catalog/index.js';
import { replaceAssignments, rolesByKey } from '../modules/roles/assignments/index.js';
import { db } from './db.js';

const SEED_WORKSPACE = {
	slug: 'lumo',
	name: 'Lumo',
	avatar: 'landscape:lumo-workspace',
};

const SEED_USERS = [
	{
		email: 'owner@lumo.dev',
		username: 'olivia',
		roles: ['OWNER'],
		password: 'Owner1234',
	},
	{
		email: 'member@lumo.dev',
		username: 'mia',
		roles: ['MEMBER'],
		password: 'Member1234',
	},
];

async function main(): Promise<void> {
	await syncAuthorizationCatalog({ client: db });

	const workspace = await db.orm.public.Workspace.upsert({
		create: SEED_WORKSPACE,
		update: { avatar: SEED_WORKSPACE.avatar, name: SEED_WORKSPACE.name },
		conflictOn: { slug: SEED_WORKSPACE.slug },
	});

	for (const seed of SEED_USERS) {
		const passwordHash = await argon2.hash(seed.password);

		const user = await db.orm.public.User.upsert({
			create: {
				email: seed.email,
				username: seed.username,
				passwordHash,
				avatar: `lorelei:${seed.username}`,
			},
			update: { avatar: `lorelei:${seed.username}`, passwordHash, username: seed.username },
			conflictOn: { email: seed.email },
		});

		const membership = await db.orm.public.Membership.upsert({
			create: { userId: user.id, workspaceId: workspace.id },
			update: {},
			conflictOn: { userId: user.id, workspaceId: workspace.id },
		});

		const roles = await rolesByKey({
			client: db,
			workspaceId: workspace.id,
			keys: seed.roles,
		});

		await replaceAssignments({
			client: db,
			membershipId: membership.id,
			roleIds: roles.map((role) => role.id),
		});

		console.log(
			`seeded ${seed.email} / ${seed.password} (${seed.roles.join(', ')} in ${workspace.slug})`,
		);
	}
}

main()
	.catch((error: unknown) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => db.close());

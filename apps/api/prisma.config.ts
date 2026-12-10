import { config } from 'dotenv';
import { definePrismaConfig } from 'prisma/config';
import { defineConfig, postgres17, postgresDriver } from '@prisma/orm-postgres/config';

config({ path: '../../.env' });
config({ path: '.env', override: true });

export default definePrismaConfig({
	orm: defineConfig({
		contract: {
			path: './src/prisma/contract.prisma',
			requiredCapabilities: [...postgres17, ...postgresDriver],
		},
		db: {
			connection: process.env['DATABASE_URL']!,
		},
	}),
});

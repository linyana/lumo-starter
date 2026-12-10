import { config } from 'dotenv';
import postgres from '@prisma/orm-postgres/runtime';
import { contract } from '../common/db/contract.js';

config({ path: '../../.env' });
config({ path: '.env', override: true });

/** The client the one-off scripts in this folder use; the API builds its own in PrismaService. */
export const db = postgres({ contract, url: process.env['DATABASE_URL']! });

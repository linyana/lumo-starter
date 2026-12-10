import { contractFromJson } from '@prisma/orm-postgres/static';
import contractJson from '../../prisma/contract.json' with { type: 'json' };
import type { Contract } from '../../prisma/contract.js';

export const contract = contractFromJson<Contract>(contractJson);

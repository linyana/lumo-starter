import { syncAuthorizationCatalog } from '../modules/authorization/catalog/index.js';
import { db } from './db.js';

await syncAuthorizationCatalog({ client: db });
console.log('permission catalog and system roles are in step with the code');

await db.close();

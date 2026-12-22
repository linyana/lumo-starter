#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/92d5be09a4979c266d6a890c3cf9a9867cdfb7a0b9784101a583bfc0195e2344/contract';
import startContract from '../../snapshots/92d5be09a4979c266d6a890c3cf9a9867cdfb7a0b9784101a583bfc0195e2344/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/9d0fcaf0cae22a0654affcfcc43dc8242a084d26370effd4073bbe7296a5c0a7/contract';
import endContract from '../../snapshots/9d0fcaf0cae22a0654affcfcc43dc8242a084d26370effd4073bbe7296a5c0a7/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('avatar', 'character varying(96)', {
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 96 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'workspaces',
        column: col('avatar', 'character varying(96)', {
          codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 96 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

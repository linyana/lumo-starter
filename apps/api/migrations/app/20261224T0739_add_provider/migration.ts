#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9d0fcaf0cae22a0654affcfcc43dc8242a084d26370effd4073bbe7296a5c0a7/contract';
import startContract from '../../snapshots/9d0fcaf0cae22a0654affcfcc43dc8242a084d26370effd4073bbe7296a5c0a7/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ee332d434f49d5f8ffa1a7c0e12af6a77439a1d9a8acdd15c27de82a9bdeeb7b/contract';
import endContract from '../../snapshots/ee332d434f49d5f8ffa1a7c0e12af6a77439a1d9a8acdd15c27de82a9bdeeb7b/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'models',
        columns: [
          col('cacheReadPricePerMTok', 'numeric(12,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 6 } },
          }),
          col('cacheWritePricePerMTok', 'numeric(12,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 6 } },
          }),
          col('contextWindow', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('inputPricePerMTok', 'numeric(12,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 6 } },
          }),
          col('maxOutput', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('modelId', 'character varying(128)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 128 } },
          }),
          col('name', 'character varying(80)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('options', 'jsonb', {
            notNull: true,
            default: lit({}),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('outputPricePerMTok', 'numeric(12,6)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 6 } },
          }),
          col('providerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'providers',
        columns: [
          col('apiKeyCiphertext', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('apiKeyHint', 'character varying(16)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('baseUrl', 'character varying(512)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 512 } },
          }),
          col('catalog', 'jsonb', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('catalogSyncedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('options', 'jsonb', {
            notNull: true,
            default: lit({}),
            codecRef: { codecId: 'pg/jsonb@1' },
          }),
          col('protocol', 'character varying(16)', {
            notNull: true,
            default: lit('chat'),
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 16 } },
          }),
          col('slug', 'character varying(48)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 48 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('vendor', 'character varying(64)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 64 } },
          }),
          col('workspaceId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'models',
        constraint: 'models_providerId_modelId_key',
        columns: ['providerId', 'modelId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'providers',
        constraint: 'providers_workspaceId_name_key',
        columns: ['workspaceId', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'providers',
        constraint: 'providers_workspaceId_slug_key',
        columns: ['workspaceId', 'slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'models',
        index: 'models_providerId_idx_d1904c54',
        columns: ['providerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'providers',
        index: 'providers_workspaceId_idx_ba65f874',
        columns: ['workspaceId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'models',
        foreignKey: {
          name: 'models_providerId_fkey',
          columns: ['providerId'],
          references: { schema: 'public', table: 'providers', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'providers',
        foreignKey: {
          name: 'providers_workspaceId_fkey',
          columns: ['workspaceId'],
          references: { schema: 'public', table: 'workspaces', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

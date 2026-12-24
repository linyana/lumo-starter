import { Injectable } from '@nestjs/common';
import {
	randomAvatarDescriptor,
	WORKSPACE_AVATAR_STYLES,
	type CreateWorkspaceInput,
	type FieldError,
	type UpdateWorkspaceInput,
	type Workspace as WireWorkspace,
} from '@lumo/shared';
import { DbService } from '../../common/db/db.service.js';
import { AppException } from '../../common/errors/app.exception.js';
import type { AuthPrincipal } from '../../common/types/index.js';
import { replaceAssignments, roleByKey } from '../roles/assignments/index.js';
import { toWireWorkspace } from './mapper/index.js';

@Injectable()
export class WorkspacesService {
	constructor(private readonly db: DbService) {}

	async create({
		principal,
		input,
	}: {
		principal: AuthPrincipal;
		input: CreateWorkspaceInput;
	}): Promise<WireWorkspace> {
		const taken = await this.db.orm.public.Workspace.whereUnique({ slug: input.slug })
			.select('id')
			.first();

		if (taken) {
			const message = 'That workspace URL is taken';
			const details: FieldError[] = [{ path: 'slug', message }];
			throw new AppException({ code: 'CONFLICT', message, details });
		}

		const row = await this.db.transaction(async (tx) => {
			const workspace = await tx.orm.public.Workspace.create({
				name: input.name,
				slug: input.slug,
				avatar: input.avatar ?? randomAvatarDescriptor({ styles: WORKSPACE_AVATAR_STYLES }),
			});

			const membership = await tx.orm.public.Membership.create({
				userId: principal.id,
				workspaceId: workspace.id,
			});

			const owner = await roleByKey({ client: tx, workspaceId: workspace.id, key: 'OWNER' });

			await replaceAssignments({
				client: tx,
				membershipId: membership.id,
				roleIds: [owner.id],
			});

			return workspace;
		});

		return toWireWorkspace(row);
	}

	async update({
		principal,
		id,
		input,
	}: {
		principal: AuthPrincipal;
		id: string;
		input: UpdateWorkspaceInput;
	}): Promise<WireWorkspace> {
		if (id !== principal.workspaceId) throw new AppException('NOT_FOUND');

		const row = await this.db.orm.public.Workspace.whereUnique({ id }).first();
		if (!row) throw new AppException('NOT_FOUND');

		const patch: { avatar?: string; name?: string } = {};
		if (input.name !== undefined) patch.name = input.name;
		if (input.avatar !== undefined) patch.avatar = input.avatar;

		if (Object.keys(patch).length === 0) return toWireWorkspace(row);

		await this.db.orm.public.Workspace.whereUnique({ id }).update(patch);

		const updated = await this.db.orm.public.Workspace.whereUnique({ id }).firstOrThrow();
		return toWireWorkspace(updated);
	}
}

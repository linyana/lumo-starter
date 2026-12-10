import { Injectable } from '@nestjs/common';
import { userSettingContentDefaults, userSettingContentSchema } from '@lumo/shared';
import type { UpdateUserSettingInput, UserSetting, UserSettingContent } from '@lumo/shared';
import { PrismaService } from '../../common/db/prisma.service.js';
import { storedContent, toWireUserSetting } from './mapper/index.js';

const scopeOf = (userId: string) => ({ type: 'user', ownerId: userId });

@Injectable()
export class SettingsService {
	constructor(private readonly prisma: PrismaService) {}

	async mine(userId: string): Promise<UserSetting> {
		const row = await this.prisma.orm.public.Setting.whereUnique(scopeOf(userId)).first();
		return toWireUserSetting(row);
	}

	async updateMine({
		userId,
		input,
	}: {
		userId: string;
		input: UpdateUserSettingInput;
	}): Promise<UserSetting> {
		const scope = scopeOf(userId);

		const current = await this.prisma.orm.public.Setting.whereUnique(scope).first();
		const content: UserSettingContent = userSettingContentSchema.parse({
			...userSettingContentDefaults,
			...storedContent(current?.content),
			...input,
		});

		const row = await this.prisma.orm.public.Setting.upsert({
			create: { ...scope, content },
			update: { content },
			conflictOn: scope,
		});

		return toWireUserSetting(row);
	}
}

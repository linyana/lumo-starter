import {
	userSettingContentDefaults,
	userSettingContentSchema,
	type UserSetting,
	type UserSettingContent,
} from '@lumo/shared';

export const storedContent = (content: unknown): Partial<UserSettingContent> => {
	const parsed = userSettingContentSchema.partial().safeParse(content);
	return parsed.success ? parsed.data : {};
};

export const toWireUserSetting = (
	row: { content: unknown; updatedAt: Date } | null,
): UserSetting => ({
	type: 'user',
	content: { ...userSettingContentDefaults, ...storedContent(row?.content) },
	updatedAt: row?.updatedAt.toISOString() ?? null,
});

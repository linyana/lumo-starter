import { z } from 'zod';
import { TIMEZONE_DEFAULT, timezoneSchema } from '../../../common/field';
import type { UserSettingContent } from './types';

export const settingTypes = ['user'] as const;

export const settingTypeSchema = z.enum(settingTypes);

export const userSettingContentSchema = z.object({
	timezone: timezoneSchema,
});

export const userSettingContentDefaults = {
	timezone: TIMEZONE_DEFAULT,
} satisfies UserSettingContent;

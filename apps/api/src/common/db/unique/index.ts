import type { FieldError } from '@lumo/shared';
import { AppException } from '../../errors/app.exception.js';
import type { DbService } from '../db.service.js';

type UniqueUserField = 'email' | 'username';

const MESSAGE: Record<UniqueUserField, string> = {
	email: 'That email is already registered',
	username: 'That username is taken',
};

export const assertUserFieldFree = async ({
	db,
	field,
	value,
}: {
	db: DbService;
	field: UniqueUserField;
	value: string;
}): Promise<void> => {
	const users = db.orm.public.User.select('id');

	const taken =
		field === 'email'
			? await users.where({ email: value }).first()
			: await users.where({ username: value }).first();

	if (!taken) return;

	const details: FieldError[] = [{ path: field, message: MESSAGE[field] }];
	throw new AppException({ code: 'CONFLICT', message: MESSAGE[field], details });
};

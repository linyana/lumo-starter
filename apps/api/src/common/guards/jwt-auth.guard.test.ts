import { type ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it } from 'vitest';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';
import type { PresenceService } from '../presence/index.js';
import type { AuthenticatedRequest } from '../types/index.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { AppException } from '../errors/app.exception.js';

const SECRET = 'test-access-secret-0123456789abcdef';

const jwt = new JwtService();
const config = { getOrThrow: () => SECRET } as unknown as ConfigService;
const touched: { sessionId: string; userId: string }[] = [];
const presence = {
	touch: (args: { sessionId: string; userId: string }) => touched.push(args),
} as unknown as PresenceService;
const guard = new JwtAuthGuard(new Reflector(), jwt, config, presence);

const grant = {
	sub: '1e0e4c62-2b0f-4a1f-9a1e-6d1b1e0b1a11',
	wid: '2e0e4c62-2b0f-4a1f-9a1e-6d1b1e0b1a22',
	mid: '3e0e4c62-2b0f-4a1f-9a1e-6d1b1e0b1a33',
	sid: '4e0e4c62-2b0f-4a1f-9a1e-6d1b1e0b1a44',
	email: 'owner@lumo.dev',
	roles: [{ key: 'OWNER', name: 'Owner' }],
	perms: ['member:read'],
};

const token = (payload: Record<string, unknown>, options: { expiresIn?: number } = {}) =>
	jwt.sign(payload, { secret: SECRET, ...options });

const requestOf = ({
	authorization,
	publicRoute = false,
}: {
	authorization?: string;
	publicRoute?: boolean;
}): { context: ExecutionContext; request: AuthenticatedRequest } => {
	const handler = (): void => undefined;
	if (publicRoute) Reflect.defineMetadata(IS_PUBLIC_KEY, true, handler);

	const request = { headers: authorization ? { authorization } : {} } as AuthenticatedRequest;

	const context = {
		getHandler: () => handler,
		getClass: () => class Controller {},
		switchToHttp: () => ({ getRequest: () => request }),
	} as unknown as ExecutionContext;

	return { context, request };
};

const codeOf = async (run: () => Promise<unknown>): Promise<string | undefined> => {
	try {
		await run();
		return undefined;
	} catch (error) {
		return error instanceof AppException ? error.code : String(error);
	}
};

describe('JwtAuthGuard', () => {
	it('builds the principal from the token, without reading the database', async () => {
		const { context, request } = requestOf({ authorization: `Bearer ${await token(grant)}` });

		await expect(guard.canActivate(context)).resolves.toBe(true);
		expect(request.principal).toEqual({
			id: grant.sub,
			email: grant.email,
			workspaceId: grant.wid,
			membershipId: grant.mid,
			sessionId: grant.sid,
			roles: grant.roles,
			permissions: grant.perms,
		});
		expect(touched.at(-1)).toEqual({ sessionId: grant.sid, userId: grant.sub });
	});

	it('lets a public route through without a token', async () => {
		const { context } = requestOf({ publicRoute: true });

		await expect(guard.canActivate(context)).resolves.toBe(true);
	});

	it('refuses a token that carries no grant', async () => {
		const { context } = requestOf({
			authorization: `Bearer ${await token({ sub: grant.sub, wid: grant.wid })}`,
		});

		expect(await codeOf(() => guard.canActivate(context))).toBe('UNAUTHORIZED');
	});

	it('refuses a permission that left the catalog', async () => {
		const { context } = requestOf({
			authorization: `Bearer ${await token({ ...grant, perms: ['member:archive'] })}`,
		});

		expect(await codeOf(() => guard.canActivate(context))).toBe('UNAUTHORIZED');
	});

	it('refuses an expired token', async () => {
		const { context } = requestOf({
			authorization: `Bearer ${await token(grant, { expiresIn: -1 })}`,
		});

		expect(await codeOf(() => guard.canActivate(context))).toBe('UNAUTHORIZED');
	});
});

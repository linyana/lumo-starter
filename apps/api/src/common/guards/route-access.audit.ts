import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { PATH_METADATA } from '@nestjs/common/constants';
import { DiscoveryService, MetadataScanner, Reflector } from '@nestjs/core';
import { PERMISSION_KEYS } from '@lumo/shared';
import { AUTHENTICATED_ONLY_KEY } from '../decorators/authenticated-only.decorator.js';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator.js';

type ControllerInstance = { instance: object; metatype?: unknown };
type RouteTargets = [Function, Function];
type Route = { name: string; targets: RouteTargets };

const declaresAccess = ({
	reflector,
	targets,
}: {
	reflector: Reflector;
	targets: RouteTargets;
}): boolean =>
	reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets) === true ||
	reflector.getAllAndOverride<boolean>(AUTHENTICATED_ONLY_KEY, targets) === true ||
	(reflector.getAllAndOverride<unknown[]>(PERMISSIONS_KEY, targets)?.length ?? 0) > 0;

@Injectable()
export class RouteAccessAudit implements OnApplicationBootstrap {
	private readonly logger = new Logger(RouteAccessAudit.name);

	constructor(
		private readonly discovery: DiscoveryService,
		private readonly scanner: MetadataScanner,
		private readonly reflector: Reflector,
	) {}

	onApplicationBootstrap(): void {
		this.assertEveryRouteDecides();
		this.assertEveryPermissionIsRequired();
		this.logger.log('Every route declares an access rule, and every permission guards a route');
	}

	undecidedHosts(): string[] {
		return this.routes()
			.filter(({ targets }) => !declaresAccess({ reflector: this.reflector, targets }))
			.map(({ name }) => name);
	}

	unenforcedPermissions(): string[] {
		const required = new Set<string>();

		for (const { targets } of this.routes()) {
			const declared = this.reflector.getAllAndOverride<readonly string[]>(
				PERMISSIONS_KEY,
				targets,
			);

			for (const permission of declared ?? []) required.add(permission);
		}

		return PERMISSION_KEYS.filter((permission) => !required.has(permission));
	}

	private routes(): Route[] {
		const controllers = this.discovery.getControllers() as ControllerInstance[];

		return controllers.flatMap((wrapper) => {
			const prototype = Object.getPrototypeOf(wrapper.instance) as object | null;
			const name =
				(wrapper.metatype as { name?: string } | undefined)?.name ?? 'AnonymousController';

			return this.scanner
				.getAllMethodNames(prototype)
				.filter((method) => {
					const handler = (prototype as Record<string, object>)[method];
					return (
						typeof handler === 'function' &&
						Reflect.getMetadata(PATH_METADATA, handler) !== undefined
					);
				})
				.map((method) => ({
					name: `${name}.${method}`,
					targets: [
						(prototype as Record<string, object>)[method] as Function,
						wrapper.instance.constructor,
					] as RouteTargets,
				}));
		});
	}

	private assertEveryRouteDecides(): void {
		const undecided = this.undecidedHosts();

		if (undecided.length === 0) return;

		throw new Error(
			[
				'These routes declare no access rule, so a request could reach them unchecked:',
				...undecided.map((route) => `  - ${route}`),
				'Mark each one @Public, @AuthenticatedOnly or @RequirePermissions.',
			].join('\n'),
		);
	}

	private assertEveryPermissionIsRequired(): void {
		const unenforced = this.unenforcedPermissions();

		if (unenforced.length === 0) return;

		throw new Error(
			[
				'These permissions guard no route, so a role granting them buys nothing:',
				...unenforced.map((permission) => `  - ${permission}`),
				'Require each one on the route it governs, or drop it from PERMISSION_KEYS.',
			].join('\n'),
		);
	}
}

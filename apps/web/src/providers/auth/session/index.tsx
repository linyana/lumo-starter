import {
	filterAccess,
	grantOf,
	type AuthResult,
	type Permission,
	type LoginInput,
	type Member,
	type PatchProfileInput,
	type RegisterInput,
	type Session,
	type UpdateWorkspaceInput,
	type WithAccess,
	type Workspace,
} from '@lumo/shared';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi, workspacesApi } from '@/api';
import { onUnauthorized, refreshSession, setAccessToken } from '@/lib';
import { AccessProvider } from '@/providers/access';
import { AuthContext, type AuthContextValue } from './context';

type AuthStatus = 'loading' | 'anonymous' | 'authenticated' | 'unreachable';

const sessionOf = ({
	user,
	permissions,
	workspace,
	workspaces,
}: AuthResult | Session): Session => ({
	user,
	permissions,
	workspace,
	workspaces,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
	const [session, setSession] = useState<Session | null>(null);
	const [status, setStatus] = useState<AuthStatus>('loading');

	const refresh = useCallback(async () => {
		setStatus('loading');

		const outcome = await refreshSession();

		if (outcome.status === 'refreshed') {
			setSession(sessionOf(outcome.result));
			setStatus('authenticated');
		} else {
			setStatus(outcome.status === 'expired' ? 'anonymous' : 'unreachable');
		}
	}, []);

	useEffect(() => {
		refresh();
	}, [refresh]);

	useEffect(() => {
		onUnauthorized(() => {
			setSession(null);
			setStatus('anonymous');
		});
	}, []);

	const adopt = useCallback((result: AuthResult) => {
		setAccessToken(result.accessToken);
		setSession(sessionOf(result));
		setStatus('authenticated');
	}, []);

	const login = useCallback(
		async (input: LoginInput) => {
			adopt(await authApi.login(input));
		},
		[adopt],
	);

	const register = useCallback(
		async (input: RegisterInput) => {
			adopt(await authApi.register(input));
		},
		[adopt],
	);

	const updateProfile = useCallback(async (input: PatchProfileInput): Promise<Member> => {
		const next = await authApi.updateProfile(input);
		setSession((current) => (current ? { ...current, user: next } : current));
		return next;
	}, []);

	const updateWorkspace = useCallback(
		async (input: UpdateWorkspaceInput): Promise<Workspace> => {
			const workspaceId = session?.workspace?.id;
			if (workspaceId === undefined) throw new Error('No workspace is selected');

			const next = await workspacesApi.update({ id: workspaceId, ...input });

			setSession((current) =>
				current === null
					? current
					: {
							...current,
							workspace: current.workspace?.id === next.id ? next : current.workspace,
							workspaces: current.workspaces.map((entry) => (entry.id === next.id ? next : entry)),
						},
			);

			return next;
		},
		[session?.workspace?.id],
	);

	const switchWorkspace = useCallback(
		async (workspaceId: string) => {
			adopt(await authApi.switchWorkspace({ workspaceId }));
		},
		[adopt],
	);

	const logout = useCallback(async () => {
		try {
			await authApi.logout();
		} finally {
			setAccessToken(null);
			setSession(null);
			setStatus('anonymous');
		}
	}, []);

	const user = session?.user ?? null;
	const permissions = useMemo(() => session?.permissions ?? [], [session]);
	const workspace = session?.workspace ?? null;
	const workspaces = useMemo(() => session?.workspaces ?? [], [session]);

	const grant = useMemo(
		() => grantOf({ roles: user?.roles ?? [], permissions: session?.permissions ?? [] }),
		[user, session],
	);

	const can = useCallback(
		(permission: Permission) => grant.permissions.includes(permission),
		[grant],
	);

	const filter = useCallback(
		<T extends WithAccess>(items: readonly T[]) => filterAccess({ items, grant }),
		[grant],
	);

	const value = useMemo<AuthContextValue>(
		() => ({
			user,
			workspace,
			workspaces,
			permissions,
			status,
			login,
			register,
			updateProfile,
			updateWorkspace,
			switchWorkspace,
			logout,
			refresh,
			can,
			filter,
		}),
		[
			user,
			workspace,
			workspaces,
			permissions,
			status,
			login,
			register,
			updateProfile,
			updateWorkspace,
			switchWorkspace,
			logout,
			refresh,
			can,
			filter,
		],
	);

	return (
		<AuthContext.Provider value={value}>
			<AccessProvider grant={grant}>{children}</AccessProvider>
		</AuthContext.Provider>
	);
};


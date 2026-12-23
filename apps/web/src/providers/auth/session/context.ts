import type {
	LoginInput,
	Member,
	PatchProfileInput,
	Permission,
	RegisterInput,
	UpdateWorkspaceInput,
	WithAccess,
	Workspace,
} from '@lumo/shared';
import { createContext, useContext, type Context } from 'react';

export type AuthContextValue = {
	user: Member | null;
	workspace: Workspace | null;
	workspaces: Workspace[];
	permissions: Permission[];
	status: 'loading' | 'anonymous' | 'authenticated' | 'unreachable';
	login: (input: LoginInput) => Promise<void>;
	register: (input: RegisterInput) => Promise<void>;
	updateProfile: (input: PatchProfileInput) => Promise<Member>;
	updateWorkspace: (input: UpdateWorkspaceInput) => Promise<Workspace>;
	switchWorkspace: (workspaceId: string) => Promise<void>;
	logout: () => Promise<void>;
	refresh: () => Promise<void>;
	can: (permission: Permission) => boolean;
	filter: <T extends WithAccess>(items: readonly T[]) => T[];
};

// Fast Refresh re-evaluates this module, so a fresh context would orphan the provider already mounted.
export const AuthContext =
	(import.meta.hot?.data.authContext as Context<AuthContextValue | null> | undefined) ??
	createContext<AuthContextValue | null>(null);

if (import.meta.hot) import.meta.hot.data.authContext = AuthContext;

export const useAuth = (): AuthContextValue => {
	const context = useContext(AuthContext);
	if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
	return context;
};

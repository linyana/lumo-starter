import { grantOf, type AccessGrant } from '@lumo/shared';
import { createContext, useContext, type Context, type ReactNode } from 'react';

// Fast Refresh re-evaluates this module, so a fresh context would orphan the provider already mounted.
const AccessContext =
	(import.meta.hot?.data.accessContext as Context<AccessGrant> | undefined) ??
	createContext<AccessGrant>(grantOf());

if (import.meta.hot) import.meta.hot.data.accessContext = AccessContext;

type IPropsType = {
	grant: AccessGrant;
	children: ReactNode;
};

export const AccessProvider = ({ grant, children }: IPropsType) => (
	<AccessContext.Provider value={grant}>{children}</AccessContext.Provider>
);

export const useAccess = (): AccessGrant => useContext(AccessContext);

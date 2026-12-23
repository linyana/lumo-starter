import { grantOf, type AccessGrant } from '@lumo/shared';
import { createContext, useContext, type Context } from 'react';

// Fast Refresh re-evaluates this module, so a fresh context would orphan the provider already mounted.
export const AccessContext =
	(import.meta.hot?.data.accessContext as Context<AccessGrant> | undefined) ??
	createContext<AccessGrant>(grantOf());

if (import.meta.hot) import.meta.hot.data.accessContext = AccessContext;

export const useAccess = (): AccessGrant => useContext(AccessContext);

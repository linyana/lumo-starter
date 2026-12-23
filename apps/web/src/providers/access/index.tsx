import type { AccessGrant } from '@lumo/shared';
import type { ReactNode } from 'react';
import { AccessContext } from './context';

type IPropsType = {
	grant: AccessGrant;
	children: ReactNode;
};

export const AccessProvider = ({ grant, children }: IPropsType) => (
	<AccessContext.Provider value={grant}>{children}</AccessContext.Provider>
);

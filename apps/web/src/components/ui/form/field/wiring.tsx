import type { ReactNode } from 'react';
import { NO_WIRING, WiringContext, type FieldWiring } from './context';

export const FieldWiringProvider = ({
	wiring,
	children,
}: {
	wiring?: FieldWiring;
	children: ReactNode;
}) => <WiringContext.Provider value={wiring ?? NO_WIRING}>{children}</WiringContext.Provider>;

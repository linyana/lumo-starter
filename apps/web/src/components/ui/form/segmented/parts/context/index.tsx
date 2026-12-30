import { createContext, useContext } from 'react';

export type SegmentedSize = 'sm' | 'md' | 'lg';

export type SegmentedContextValue = {
	size: SegmentedSize;
	value?: string;
	block: boolean;
};

export const SegmentedContext = createContext<SegmentedContextValue>({
	size: 'md',
	block: false,
});

export function useSegmented() {
	return useContext(SegmentedContext);
}

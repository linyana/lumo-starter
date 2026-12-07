import { createContext, useContext } from 'react';

export type Theme = 'light' | 'dark';

export type TokenOverrides = Record<Theme, Record<string, string>>;

export type TokenEditor = {
	theme: Theme;
	overrides: TokenOverrides;
	count: number;
	set: (input: { name: string; value: string }) => void;
	reset: () => void;
	valueOf: (name: string) => string;
	overridden: (name: string) => boolean;
};

export const TokenEditorContext = createContext<TokenEditor | null>(null);

export const useTokenEditor = (): TokenEditor => {
	const context = useContext(TokenEditorContext);
	if (context === null) throw new Error('useTokenEditor must be used inside <TokenEditorProvider>');
	return context;
};

import type { UpdateUserSettingInput, UserSettingContent } from '@lumo/shared';
import { createContext, useContext, type Context } from 'react';

export type SettingContextValue = {
	settings: UserSettingContent;
	ready: boolean;
	update: (input: UpdateUserSettingInput) => Promise<UserSettingContent>;
};

// Fast Refresh re-evaluates this module, so a fresh context would orphan the provider already mounted.
export const SettingContext =
	(import.meta.hot?.data.settingContext as Context<SettingContextValue | null> | undefined) ??
	createContext<SettingContextValue | null>(null);

if (import.meta.hot) import.meta.hot.data.settingContext = SettingContext;

export const useSetting = (): SettingContextValue => {
	const context = useContext(SettingContext);
	if (!context) throw new Error('useSetting must be used inside <SettingProvider>');
	return context;
};

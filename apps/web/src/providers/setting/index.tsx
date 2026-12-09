import {
	userSettingContentDefaults,
	type UpdateUserSettingInput,
	type UserSetting,
	type UserSettingContent,
} from '@lumo/shared';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type Context,
	type ReactNode,
} from 'react';
import { settingsApi } from '@/api';
import { useHttp } from '@/hooks';
import { useAuth } from '@/providers/auth';

type SettingContextValue = {
	settings: UserSettingContent;
	ready: boolean;
	update: (input: UpdateUserSettingInput) => Promise<UserSettingContent>;
};

// Fast Refresh re-evaluates this module, so a fresh context would orphan the provider already mounted.
const SettingContext =
	(import.meta.hot?.data.settingContext as Context<SettingContextValue | null> | undefined) ??
	createContext<SettingContextValue | null>(null);

if (import.meta.hot) import.meta.hot.data.settingContext = SettingContext;

const EMPTY: UserSetting = { type: 'user', content: userSettingContentDefaults, updatedAt: null };

/**
 * Settings are preferences, so this provider reports `ready` rather than withholding the app while
 * they load: the two screens that open on a stored value wait for it themselves. Withholding here
 * covered every route, and the design pages — public, so they paint before the session resolves —
 * flashed a full-page loader a moment after they had already appeared.
 */
export const SettingProvider = ({ children }: { children: ReactNode }) => {
	const { status } = useAuth();

	const [setting, setSetting] = useState<UserSetting>(EMPTY);
	const [ready, setReady] = useState(false);

	const { fetchData: load } = useHttp({ endpoint: settingsApi.mine, toastError: false });

	useEffect(() => {
		if (status !== 'authenticated') {
			setSetting(EMPTY);
			setReady(false);
			return;
		}

		let live = true;

		void load().then((result) => {
			if (!live) return;
			if (result?.ok === true) setSetting(result.data);
			setReady(true);
		});

		return () => {
			live = false;
		};
	}, [status, load]);

	const update = useCallback(async (input: UpdateUserSettingInput): Promise<UserSettingContent> => {
		const next = await settingsApi.update(input);
		setSetting(next);
		return next.content;
	}, []);

	const value = useMemo<SettingContextValue>(
		() => ({ settings: setting.content, ready, update }),
		[setting.content, ready, update],
	);

	return <SettingContext.Provider value={value}>{children}</SettingContext.Provider>;
};

export const useSetting = (): SettingContextValue => {
	const context = useContext(SettingContext);
	if (!context) throw new Error('useSetting must be used inside <SettingProvider>');
	return context;
};

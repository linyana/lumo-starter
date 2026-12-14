import { userSettingContentSchema } from '@lumo/shared';
import { Field, Form, Select, SettingsGroup, useForm, type SelectOption } from '@/components';
import { themes, useHttp, type Theme } from '@/hooks';
import { useSetting } from '@/providers/setting';
import { useTheme } from '@/providers/theme';

const labels: Record<Theme, string> = {
	light: 'Light',
	dark: 'Dark',
	system: 'System',
};

const themeOptions: SelectOption<Theme>[] = themes.map((value) => ({
	value,
	label: labels[value],
}));

const timezoneOptions: SelectOption<string>[] = [
	...new Set(['UTC', ...Intl.supportedValuesOf('timeZone')]),
]
	.sort((a, b) => a.localeCompare(b))
	.map((zone) => ({ value: zone, label: zone }));

export const PreferenceSection = () => {
	const { theme, setTheme } = useTheme();
	const { settings, ready, update } = useSetting();
	const form = useForm();

	const autosave = useHttp({ endpoint: update, successMessage: 'Preference saved', form });

	// A form seeds once, from whatever it is given at mount: it waits for the stored preference
	// rather than opening on the default and refusing to take the real one afterwards.
	if (!ready) return null;

	return (
		<Form
			form={form}
			schema={userSettingContentSchema}
			initial={settings}
			autosave={autosave}
			commitOn="change"
		>
			<SettingsGroup
				title="Preference"
				items={[
					{
						title: 'Theme',
						description: 'Choose a color scheme or follow your system setting.',
						content: (
							<Select
								ariaLabel="Theme"
								searchable={false}
								options={themeOptions}
								value={theme}
								onChange={(next) => {
									if (next !== null) setTheme(next);
								}}
								size="sm"
							/>
						),
					},
					{
						title: 'Timezone',
						description:
							'The zone the server reads your timestamps, exports and scheduled work in.',
						content: (
							<Field name="timezone">
								<Select ariaLabel="Timezone" options={timezoneOptions} size="sm" />
							</Field>
						),
					},
				]}
			/>
		</Form>
	);
};

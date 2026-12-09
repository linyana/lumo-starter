import { useState } from 'react';
import { Badge, Button, Field, Select, Switch } from '@/components';

const schedules = [
	{ value: 'daily', label: 'Daily' },
	{ value: 'weekly', label: 'Weekly' },
] as const;
type Schedule = (typeof schedules)[number]['value'];
const options = [...schedules];

const defaults = { mentions: true, digest: false, schedule: 'weekly' as Schedule };

export function Preferences() {
	const [settings, setSettings] = useState(defaults);
	const [saved, setSaved] = useState(defaults);
	const [message, setMessage] = useState('');
	const dirty =
		settings.mentions !== saved.mentions ||
		settings.digest !== saved.digest ||
		settings.schedule !== saved.schedule;

	return (
		<section aria-label="Notification preferences" className="max-w-2xl space-y-5">
			<div>
				<h2 className="text-base font-semibold">Notifications</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					Choose which workspace updates you would receive.
				</p>
			</div>
			<div className="divide-y divide-border-soft border-y">
				<div className="space-y-2 py-4">
					<Switch
						label="Mentions"
						value={settings.mentions}
						onChange={(mentions) => {
							setSettings({ ...settings, mentions });
							setMessage('');
						}}
					/>
					<p className="text-sm text-muted-foreground">Get notified when someone mentions you.</p>
				</div>
				<div className="space-y-2 py-4">
					<Switch
						label="Activity digest"
						value={settings.digest}
						onChange={(digest) => {
							setSettings({ ...settings, digest });
							setMessage('');
						}}
					/>
					<p className="text-sm text-muted-foreground">
						Combine workspace updates into a single email.
					</p>
					{settings.digest && (
						<Field label="Frequency" className="mt-3 max-w-48">
							<Select<Schedule>
								ariaLabel="Digest frequency"
								searchable={false}
								options={options}
								value={settings.schedule}
								onChange={(schedule) => {
									if (schedule === null) return;
									setSettings({ ...settings, schedule });
									setMessage('');
								}}
							/>
						</Field>
					)}
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				<Button
					size="sm"
					disabled={!dirty}
					onClick={() => {
						setSaved(settings);
						setMessage('Preferences saved in this demo.');
					}}
				>
					Save preferences
				</Button>
				<Button
					size="sm"
					variant="ghost"
					disabled={!dirty}
					onClick={() => {
						setSettings(saved);
						setMessage('');
					}}
				>
					Discard
				</Button>
				{dirty && (
					<Badge variant="outline" color="neutral">
						Unsaved changes
					</Badge>
				)}
			</div>
			<p role="status" className="min-h-5 text-sm text-muted-foreground">
				{message}
			</p>
		</section>
	);
}

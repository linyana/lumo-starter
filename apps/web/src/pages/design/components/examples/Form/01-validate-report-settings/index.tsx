import { useState } from 'react';
import { z } from 'zod';
import { Button, Field, Form, Input } from '@/components';

export const title = 'Validate report settings';
export const description =
	'Save once to see field errors, then enter a report name and email address to save locally.';

export default function Example() {
	const [message, setMessage] = useState('');
	const schema = z.object({
		name: z.string({ error: 'Enter a report name.' }).trim().min(3, 'Use at least 3 characters.'),
		recipient: z.email('Enter a valid email address.'),
	});

	return (
		<Form
			className="w-full max-w-sm"
			schema={schema}
			initial={{ name: 'QA' }}
			onChange={() => setMessage('')}
			onSubmit={({ name }) => setMessage(`Saved settings for ${name}.`)}
		>
			<Field name="name" label="Report name">
				<Input placeholder="Weekly audit summary" />
			</Field>
			<Field name="recipient" label="Recipient email">
				<Input inputMode="email" autoComplete="email" placeholder="ops@example.com" />
			</Field>
			<Button type="submit" className="self-start">
				Save report settings
			</Button>
			<p role="status" className="min-h-5 text-sm text-muted-foreground">
				{message}
			</p>
		</Form>
	);
}

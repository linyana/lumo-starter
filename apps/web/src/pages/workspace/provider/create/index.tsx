import {
	NAME_MAX,
	PROVIDER_API_KEY_MAX,
	PROVIDER_BASE_URL_MAX,
	PROVIDER_SLUG_MAX,
	PROVIDER_VENDOR_MAX,
	createProviderSchema,
	type ProviderProtocol,
} from '@lumo/shared';
import { useState } from 'react';
import { providerApi } from '@/api';
import { Button, Dialog, Field, Form, Input, Select, Switch, useForm } from '@/components';
import { useHttp } from '@/hooks';
import { PROTOCOL_OPTIONS } from '../common/protocol';

type IPropsType = {
	onCreated: () => void;
};

export const CreateProvider = ({ onCreated }: IPropsType) => {
	const [open, setOpen] = useState(false);
	const form = useForm();

	const { loading, fetchData } = useHttp({
		form,
		endpoint: providerApi.create,
		successMessage: 'Provider added',
		onSuccess: () => {
			setOpen(false);
			onCreated();
		},
	});

	return (
		<Dialog
			open={open}
			onOpenChange={setOpen}
			trigger={<Button size="sm">Add provider</Button>}
			title="New provider"
			description="Connect a model provider this workspace can talk to."
			className="w-[36rem] max-w-[calc(100dvw-2rem)]"
			footer={
				<>
					<Button variant="outline" disabled={loading} onClick={() => setOpen(false)}>
						Cancel
					</Button>
					<Button loading={loading} onClick={form.submit}>
						Add provider
					</Button>
				</>
			}
		>
			<Form
				form={form}
				schema={createProviderSchema}
				initial={{ protocol: 'chat', enabled: true }}
				onSubmit={fetchData}
			>
				<Field
					name="name"
					label="Name"
					description="How this provider appears across the workspace."
				>
					<Input autoComplete="off" maxLength={NAME_MAX} placeholder="OpenRouter personal" />
				</Field>

				<Field
					name="slug"
					label="Slug"
					description="Optional. Derived from the name when left empty."
				>
					<Input
						autoComplete="off"
						autoCapitalize="none"
						spellCheck={false}
						maxLength={PROVIDER_SLUG_MAX}
						placeholder="openrouter-personal"
					/>
				</Field>

				<div className="grid gap-3 sm:grid-cols-2">
					<Field
						name="vendor"
						label="Vendor"
						description="Optional. Lowercase letters, numbers and hyphens."
					>
						<Input
							autoComplete="off"
							autoCapitalize="none"
							spellCheck={false}
							maxLength={PROVIDER_VENDOR_MAX}
							placeholder="openrouter"
						/>
					</Field>

					<Field name="protocol" label="Protocol">
						<Select<ProviderProtocol>
							options={PROTOCOL_OPTIONS}
							ariaLabel="Protocol"
							placeholder="Choose a protocol"
						/>
					</Field>
				</div>

				<Field
					name="baseUrl"
					label="Base URL"
					description="Optional. Override the vendor's default endpoint."
				>
					<Input
						type="url"
						autoComplete="off"
						maxLength={PROVIDER_BASE_URL_MAX}
						placeholder="https://openrouter.ai/api/v1"
					/>
				</Field>

				<Field
					name="apiKey"
					label="API key"
					description="Optional. Stored encrypted; only the last four characters are shown later."
				>
					<Input type="password" autoComplete="off" maxLength={PROVIDER_API_KEY_MAX} />
				</Field>

				<Field name="enabled">
					<Switch
						label="Enabled"
						description="Turn off to keep this provider here without offering it to chats."
					/>
				</Field>
			</Form>
		</Dialog>
	);
};

import { DESCRIPTION_MAX, NAME_MAX } from '@lumo/shared';
import { Field, Input, useWatch, type FormInstance } from '@/components';

const CharacterCounter = ({ value, max }: { value: string | undefined; max: number }) => (
	<span className="pointer-events-none absolute inset-y-0 inset-e-3 flex items-center text-xs tabular-nums text-muted-foreground">
		{(value ?? '').length}/{max}
	</span>
);

/** The two fields every role editor shows, so the page and the dialog cannot drift apart. */
export const RoleIdentityFields = ({ form }: { form: FormInstance }) => {
	const name = useWatch<string>({ form, name: 'name' });
	const description = useWatch<string>({ form, name: 'description' });

	return (
		<>
			<Field
				name="name"
				label="Name"
				description="What people see. Its key is derived once and never changes."
			>
				<div className="relative">
					<Input autoComplete="off" maxLength={NAME_MAX} classNames={{ input: 'pe-16' }} />
					<CharacterCounter value={name} max={NAME_MAX} />
				</div>
			</Field>

			<Field
				name="description"
				label="Description"
				description="Optional. Say what this role is for, so the next person does not have to guess."
			>
				<div className="relative">
					<Input autoComplete="off" maxLength={DESCRIPTION_MAX} classNames={{ input: 'pe-20' }} />
					<CharacterCounter value={description} max={DESCRIPTION_MAX} />
				</div>
			</Field>
		</>
	);
};

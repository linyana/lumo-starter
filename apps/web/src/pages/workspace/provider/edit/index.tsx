import { providerPresetOf, type Provider } from '@lumo/shared';
import { useState } from 'react';
import { ProviderEditor } from '../common/editor';

type IPropsType = {
	provider: Provider;
	closePanel: () => void;
	onSaved: (provider: Provider) => void;
};

export const EditProvider = ({ provider, closePanel, onSaved }: IPropsType) => {
	const [open, setOpen] = useState(true);

	return (
		<ProviderEditor
			provider={provider}
			preset={providerPresetOf({ vendor: provider.vendor }) ?? null}
			open={open}
			onOpenChange={setOpen}
			onClosed={closePanel}
			onSaved={onSaved}
		/>
	);
};

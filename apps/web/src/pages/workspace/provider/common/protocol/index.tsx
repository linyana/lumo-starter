import { PROVIDER_PROTOCOLS, type ProviderProtocol } from '@lumo/shared';
import { Badge, type SelectOption } from '@/components';
import type { Color } from '@/lib/control';

const LABEL: Record<ProviderProtocol, string> = {
	chat: 'Chat Completions',
	responses: 'Responses',
	anthropic: 'Anthropic Messages',
	gemini: 'Gemini',
};

const COLOR: Record<ProviderProtocol, Color> = {
	chat: 'info',
	responses: 'success',
	anthropic: 'warning',
	gemini: 'primary',
};

export const PROTOCOL_OPTIONS: SelectOption<ProviderProtocol>[] = PROVIDER_PROTOCOLS.map(
	(protocol) => ({ value: protocol, label: LABEL[protocol] }),
);

export const ProtocolBadge = ({ protocol }: { protocol: ProviderProtocol }) => (
	<Badge variant="soft" color={COLOR[protocol]}>
		{LABEL[protocol]}
	</Badge>
);

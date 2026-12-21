import type { NodeRequest } from '@nestjs/platform-node';

export type ClientInfo = {
	ipAddress?: string;
	userAgent?: string;
};

export const clientOf = ({ request }: { request: NodeRequest }): ClientInfo => {
	const header = request.header('user-agent');
	const userAgent = Array.isArray(header) ? header[0] : header;

	return {
		ipAddress: request.ip === undefined || request.ip === '' ? undefined : request.ip,
		userAgent: userAgent === undefined || userAgent === '' ? undefined : userAgent,
	};
};

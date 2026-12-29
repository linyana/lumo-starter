import type {
	CreateProviderInput,
	ListProvidersQuery,
	Paginated,
	Provider,
	ProviderModelsResult,
	ProviderProbeInput,
	ProviderTestInput,
	ProviderTestResultsResult,
	ProviderVerifyResult,
	UpdateProviderInput,
} from '@lumo/shared';
import { api } from '@/lib';

const list = (query: ListProvidersQuery): Promise<Paginated<Provider>> =>
	api.get<Paginated<Provider>>({ url: '/provider', params: { ...query } });

const create = (input: CreateProviderInput): Promise<Provider> =>
	api
		.post<{ provider: Provider }>({ url: '/provider', body: input })
		.then((payload) => payload.provider);

const update = ({ id, input }: { id: string; input: UpdateProviderInput }): Promise<Provider> =>
	api
		.patch<{ provider: Provider }>({ url: `/provider/${id}`, body: input })
		.then((payload) => payload.provider);

const verify = (input: ProviderProbeInput): Promise<ProviderVerifyResult> =>
	api.post<ProviderVerifyResult>({ url: '/provider/verify', body: input });

const models = (input: ProviderProbeInput): Promise<ProviderModelsResult> =>
	api.post<ProviderModelsResult>({ url: '/provider/models', body: input });

const modelsFor = ({
	id,
	input,
}: {
	id: string;
	input: ProviderProbeInput;
}): Promise<ProviderModelsResult> =>
	api.post<ProviderModelsResult>({ url: `/provider/${id}/models`, body: input });

const test = (input: ProviderTestInput): Promise<ProviderTestResultsResult> =>
	api.post<ProviderTestResultsResult>({ url: '/provider/test', body: input });

const testFor = ({
	id,
	input,
}: {
	id: string;
	input: ProviderTestInput;
}): Promise<ProviderTestResultsResult> =>
	api.post<ProviderTestResultsResult>({ url: `/provider/${id}/test`, body: input });

export const providerApi = { list, create, update, verify, models, modelsFor, test, testFor };

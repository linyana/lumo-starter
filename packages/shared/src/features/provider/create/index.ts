import { z } from 'zod';
import { nameSchema } from '../../../common/field';
import {
	PROVIDER_API_KEY_MAX,
	PROVIDER_BASE_URL_MAX,
	PROVIDER_SLUG_MAX,
	PROVIDER_SLUG_MIN,
	PROVIDER_VENDOR_MAX,
} from '../constants';
import { createProviderModelSchema } from '../model';
import { providerProtocolSchema } from '../row';

export const providerSlugSchema = z
	.string({ error: 'Slug is required' })
	.trim()
	.toLowerCase()
	.min(PROVIDER_SLUG_MIN, {
		error: `Slug must be at least ${PROVIDER_SLUG_MIN} characters`,
	})
	.max(PROVIDER_SLUG_MAX, {
		error: `Slug must be at most ${PROVIDER_SLUG_MAX} characters`,
	})
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
		error: 'Slug may only use lowercase letters, numbers and single hyphens',
	});

const slugify = (value: string): string =>
	value
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+/, '')
		.slice(0, PROVIDER_SLUG_MAX)
		.replace(/-+$/, '');

/**
 * The slug a provider takes when the user leaves it out: from the name, else the vendor, else
 * "provider". Callers append a numeric suffix when the result is taken in the workspace.
 */
export const providerSlugFrom = ({
	name,
	vendor,
}: {
	name: string;
	vendor?: string | null;
}): string => {
	const fromName = slugify(name);
	if (fromName.length >= PROVIDER_SLUG_MIN) return fromName;

	const fromVendor = slugify(vendor ?? '');
	return fromVendor.length >= PROVIDER_SLUG_MIN ? fromVendor : 'provider';
};

export const providerBaseUrlSchema = z
	.url({ error: 'Base URL must be a valid URL' })
	.max(PROVIDER_BASE_URL_MAX, {
		error: `Base URL must be at most ${PROVIDER_BASE_URL_MAX} characters`,
	});

export const providerVendorSchema = z
	.string()
	.trim()
	.toLowerCase()
	.max(PROVIDER_VENDOR_MAX, {
		error: `Vendor must be at most ${PROVIDER_VENDOR_MAX} characters`,
	})
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
		error: 'Vendor may only use lowercase letters, numbers and single hyphens',
	});

export const providerApiKeySchema = z
	.string({ error: 'API key must be a string' })
	.trim()
	.min(1, { error: 'API key is required' })
	.max(PROVIDER_API_KEY_MAX, {
		error: `API key must be at most ${PROVIDER_API_KEY_MAX} characters`,
	});

export const createProviderSchema = z.object({
	name: nameSchema,
	slug: providerSlugSchema.optional(),
	vendor: providerVendorSchema.nullable().optional(),
	baseUrl: providerBaseUrlSchema.nullable().optional(),
	protocol: providerProtocolSchema.optional(),
	apiKey: providerApiKeySchema.optional(),
	enabled: z.boolean().optional(),
	models: z.array(createProviderModelSchema).optional(),
});

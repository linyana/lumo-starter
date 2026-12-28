import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const VERSION = 'v1';
const IV_BYTES = 12;

const keyOf = (secret: string): Buffer => createHash('sha256').update(secret).digest();

export const sealSecret = ({
	plaintext,
	secret,
}: {
	plaintext: string;
	secret: string;
}): string => {
	const iv = randomBytes(IV_BYTES);
	const cipher = createCipheriv(ALGORITHM, keyOf(secret), iv);
	const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
	const tag = cipher.getAuthTag();

	return [
		VERSION,
		iv.toString('base64url'),
		tag.toString('base64url'),
		ciphertext.toString('base64url'),
	].join('.');
};

export const openSecret = ({
	sealed,
	secret,
}: {
	sealed: string;
	secret: string;
}): string | null => {
	const [version, iv, tag, ciphertext] = sealed.split('.');
	if (version !== VERSION || !iv || !tag || !ciphertext) return null;

	try {
		const decipher = createDecipheriv(ALGORITHM, keyOf(secret), Buffer.from(iv, 'base64url'));
		decipher.setAuthTag(Buffer.from(tag, 'base64url'));
		const plaintext = Buffer.concat([
			decipher.update(Buffer.from(ciphertext, 'base64url')),
			decipher.final(),
		]);

		return plaintext.toString('utf8');
	} catch {
		return null;
	}
};

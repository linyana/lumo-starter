declare module '@phc/format' {
	export function serialize(input: {
		id: string;
		version?: number;
		params?: Record<string, string | number | Buffer>;
		salt: Buffer;
		hash: Buffer;
	}): string;
	export function deserialize(input: string): {
		id: string;
		version?: string | number;
		params: Record<string, string>;
		salt: Buffer;
		hash: Buffer;
	};
}

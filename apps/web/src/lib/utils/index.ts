import { clsx, type ClassValue } from 'clsx';
import type { Ref } from 'react';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function mergeRefs<T>({
	refs,
}: {
	refs: (Ref<T> | undefined)[];
}): (value: T | null) => void {
	return (value) => {
		for (const ref of refs) {
			if (typeof ref === 'function') ref(value);
			else if (ref != null) ref.current = value;
		}
	};
}

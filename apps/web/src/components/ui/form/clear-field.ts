export function clearField(field: HTMLInputElement | HTMLTextAreaElement): void {
	const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')?.set;

	setter?.call(field, '');
	field.dispatchEvent(new Event('input', { bubbles: true }));
}

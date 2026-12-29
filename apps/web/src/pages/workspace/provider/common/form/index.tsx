export const DIALOG_FRAME = {
	content: 'gap-0 py-0',
	header: 'px-6 pt-6 pb-4',
	body: 'px-6 pb-5',
	footer: 'border-t bg-muted/20 px-6 py-4',
};

const ROW = 'grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1';

export const FIELD_ROW = `${ROW} [&>*:first-child]:justify-end [&>*:first-child]:pt-[calc((var(--control-h-md)-1.25rem)/2)] [&>*:not(:first-child)]:col-start-2`;

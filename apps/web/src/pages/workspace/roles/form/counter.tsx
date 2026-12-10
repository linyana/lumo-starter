export const counterOf = ({ value, max }: { value: string | undefined; max: number }) => (
	<span className="pointer-events-none absolute inset-y-0 inset-e-3 flex items-center text-xs tabular-nums text-muted-foreground">
		{(value ?? '').length}/{max}
	</span>
);

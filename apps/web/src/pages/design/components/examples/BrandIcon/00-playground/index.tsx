import { PROVIDER_PRESETS } from '@lumo/shared';
import { BrandIcon } from '@/components';
import type { Demo } from '../../../registry';
import { lines } from '../../util';

const icons = [...new Set(PROVIDER_PRESETS.map((preset) => preset.icon))];

const Stage = () => (
	<div className="flex flex-col items-center gap-4">
		<div className="flex flex-wrap items-center justify-center gap-3 text-foreground">
			{icons.map((name) => (
				<BrandIcon key={name} name={name} className="size-6" />
			))}
			<BrandIcon name="unknown-vendor" className="size-6" />
		</div>
		<p className="font-mono text-[11px] text-muted-foreground">
			colour logos as images · mono marks masked in currentColor · unknown falls back to generic
		</p>
	</div>
);

/**
 * Provider marks keep the vendor's own colours where the logo has them; single-tone marks are
 * masked so they follow the surrounding text colour in both themes.
 */
const demo: Demo = {
	overview: 'compact',
	controls: {},
	props: {},
	Stage,
	usage: () =>
		lines(
			'return (',
			'  <>',
			'    <BrandIcon name="claude-color" className="size-6" />',
			'    <BrandIcon name="openai" className="size-6" />',
			'  </>',
			');',
		),
};

export default demo;

import { useFieldRootContext } from '@base-ui/react/internals/field-root-context';
import { useEffect, useRef, type RefObject } from 'react';
import { glide, quickSway, toTiming, useSpring } from '@/lib/motion';
import { useFormNudge } from '../context';

const SWAY = 2;

const swayFrames: Keyframe[] = [
	{ offset: 0, translate: '0 0' },
	{ offset: 0.25, translate: `${-SWAY}px 0` },
	{ offset: 0.75, translate: `${SWAY}px 0` },
	{ offset: 1, translate: '0 0' },
];

export function useFieldShake<Element extends HTMLElement>(ref: RefObject<Element | null>): void {
	const { name } = useFieldRootContext();
	const nudge = useFormNudge(name);
	const told = useRef(nudge);
	const preset = useSpring(quickSway);

	useEffect(() => {
		if (nudge === told.current) return;
		told.current = nudge;

		const element = ref.current;
		if (element === null) return;

		glide({
			element,
			keyframes: swayFrames,
			timing: toTiming({ preset, from: -SWAY, to: SWAY }),
		});
	}, [nudge, preset, ref]);
}

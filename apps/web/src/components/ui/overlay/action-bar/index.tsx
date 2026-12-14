import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CardRoot } from '@/components/ui/display/card/parts';
import { glide, quickSway, springSlide, toTiming, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';

type IPropsType = {
	visible: boolean;
	/** Bump the number to replay the sway: the bar refusing whatever the reader just asked for. */
	attention?: number;
	children: ReactNode;
	className?: string;
};

const BAR_RISE = '140%';
const SWAY = 6;

const swayFrames: Keyframe[] = [
	{ offset: 0, translate: '0 0' },
	{ offset: 0.25, translate: `${-SWAY}px 0` },
	{ offset: 0.75, translate: `${SWAY}px 0` },
	{ offset: 1, translate: '0 0' },
];

/**
 * Above the modal viewport (z-50) so the bar stays readable while a dialog owns the screen, and
 * below the toast stack (z-~1000): a refusal the reader cannot see is a refusal they will not fix.
 */
const layer = 'pointer-events-none fixed inset-x-0 bottom-12 z-60 flex justify-center px-6';

export const ActionBar = ({ visible, attention = 0, children, className }: IPropsType) => {
	const rise = useSpring(springSlide);
	const sway = useSpring(quickSway);
	const bar = useRef<HTMLDivElement>(null);
	const told = useRef(attention);

	useEffect(() => {
		if (attention === told.current) return;
		told.current = attention;

		const element = bar.current;
		if (element === null) return;

		glide({
			element,
			keyframes: swayFrames,
			timing: toTiming({ preset: sway, from: -SWAY, to: SWAY }),
		});
	}, [attention, sway]);

	return createPortal(
		<AnimatePresence>
			{visible && (
				<motion.div
					ref={bar}
					data-slot="action-bar"
					className={layer}
					initial={{ y: BAR_RISE, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					exit={{ y: BAR_RISE, opacity: 0 }}
					transition={rise}
				>
					<CardRoot
						size="sm"
						className={cn(
							'pointer-events-auto w-full max-w-3xl flex-row flex-wrap items-center justify-between px-(--card-pad) shadow-lg',
							className,
						)}
					>
						{children}
					</CardRoot>
				</motion.div>
			)}
		</AnimatePresence>,
		document.body,
	);
};

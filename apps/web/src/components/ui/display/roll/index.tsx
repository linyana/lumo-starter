import { AnimatePresence, motion, type Variants } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { springSlide, useSpring } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type RollDirection = 'up' | 'down';

const SLIDE: Variants = {
	enter: (direction: RollDirection) => ({ y: direction === 'up' ? '100%' : '-100%' }),
	center: { y: '0%' },
	exit: (direction: RollDirection) => ({ y: direction === 'up' ? '-100%' : '100%' }),
};

export type RollProps = {
	/** Identity of the content; a new value rolls the old content out and the new one in. */
	value: string | number;
	/** Where the new content comes from: `up` lifts it from below, `down` drops it from above. */
	direction?: RollDirection;
	/** Classes for the clipping box. */
	className?: string;
	/** Classes for the animated content — a flex row or padding belongs here, not on the box. */
	contentClassName?: string;
	children: ReactNode;
};

export function Roll({
	value,
	direction = 'up',
	className,
	contentClassName,
	children,
}: RollProps) {
	const slide = useSpring(springSlide);

	return (
		<div data-slot="roll" className={cn('relative overflow-clip', className)}>
			<AnimatePresence initial={false} mode="popLayout" custom={direction}>
				<motion.div
					key={String(value)}
					custom={direction}
					className={contentClassName}
					variants={SLIDE}
					initial="enter"
					animate="center"
					exit="exit"
					transition={slide}
				>
					{children}
				</motion.div>
			</AnimatePresence>
		</div>
	);
}

export type RollNumberProps = {
	value: number;
	className?: string;
};

export function RollNumber({ value, className }: RollNumberProps) {
	const slide = useSpring(springSlide);
	const previous = useRef(value);
	const direction = useRef<RollDirection>('up');

	if (previous.current !== value) {
		direction.current = value < previous.current ? 'down' : 'up';
		previous.current = value;
	}

	const text = String(value);
	const cells = [...text].map((char, index) => ({
		key: `${text.length - 1 - index}:${char}`,
		char,
	}));

	return (
		<span
			data-slot="roll-number"
			className={cn('relative inline-flex tabular-nums [clip-path:inset(0)]', className)}
		>
			<span aria-hidden="true" className="inline-flex">
				<AnimatePresence initial={false} mode="popLayout" custom={direction.current}>
					{cells.map(({ key, char }) => (
						<motion.span
							key={key}
							custom={direction.current}
							className="inline-block"
							variants={SLIDE}
							initial="enter"
							animate="center"
							exit="exit"
							transition={slide}
						>
							{char}
						</motion.span>
					))}
				</AnimatePresence>
			</span>
			<span className="sr-only">{text}</span>
		</span>
	);
}

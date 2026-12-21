import { cn } from '@/lib/utils';
import {
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardRoot,
	CardTitle,
} from './parts';
import type { CardSize } from './parts';
import type { CardProps } from './types';

const PAD: Record<CardSize, string> = { sm: 'px-4', md: 'px-6' };

export const Card = ({
	title,
	description,
	action,
	footer,
	children,
	size = 'md',
	surface = 'gray',
	hoverable = false,
	selected = false,
	className,
	classNames,
}: CardProps) => {
	const header = title !== undefined || description !== undefined || action !== undefined;

	return (
		<CardRoot
			size={size}
			surface={surface}
			hoverable={hoverable}
			selected={selected}
			className={cn(className, classNames?.root)}
		>
			{header && (
				<CardHeader className={cn(PAD[size], classNames?.header)}>
					{title !== undefined && <CardTitle className={classNames?.title}>{title}</CardTitle>}
					{description !== undefined && (
						<CardDescription className={classNames?.description}>{description}</CardDescription>
					)}
					{action !== undefined && <CardAction className={classNames?.action}>{action}</CardAction>}
				</CardHeader>
			)}
			{children !== undefined && (
				<CardContent className={cn(PAD[size], classNames?.content)}>{children}</CardContent>
			)}
			{footer !== undefined && (
				<CardFooter className={cn(PAD[size], classNames?.footer)}>{footer}</CardFooter>
			)}
		</CardRoot>
	);
};

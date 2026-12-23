import { Bug, Copy } from 'lucide-react';
import { useState } from 'react';
import { Link, isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { Button, Dialog, ScrollArea } from '@/components';
import { toastError, toastSuccess } from '@/lib';

type ErrorStatus = 401 | 403 | 404 | 500 | 502;

type ErrorKey = ErrorStatus | 'client';

type ErrorConfig = {
	title: string;
	subtitle: string;
	actions: 'login' | 'home' | 'retry';
};

const ERROR_CONFIG: Record<ErrorKey, ErrorConfig> = {
	401: {
		title: 'Please sign in',
		subtitle: 'You need to be logged in to view this page.',
		actions: 'login',
	},
	403: {
		title: 'No access',
		subtitle: "You don't have permission for this page.",
		actions: 'home',
	},
	404: {
		title: 'Page not found',
		subtitle: "This page doesn't exist or has been moved.",
		actions: 'home',
	},
	client: {
		title: 'Something went wrong',
		subtitle: 'This page ran into an unexpected problem. Reloading usually clears it.',
		actions: 'retry',
	},
	500: {
		title: 'Server error',
		subtitle: 'The server could not complete this request. Try again in a moment.',
		actions: 'retry',
	},
	502: {
		title: 'Under maintenance',
		subtitle: "We're upgrading. This usually takes a few minutes.",
		actions: 'retry',
	},
};

const keyOf = (error: unknown): ErrorKey => {
	if (!isRouteErrorResponse(error)) return 'client';
	if (error.status in ERROR_CONFIG) return error.status as ErrorStatus;
	return error.status >= 500 ? 500 : 404;
};

const detailOf = (error: unknown): string | undefined => {
	if (isRouteErrorResponse(error)) return undefined;
	if (error instanceof Error) return [error.message, error.stack].filter(Boolean).join('\n\n');
	return typeof error === 'string' ? error : undefined;
};

const ErrorActions = ({ type }: { type: ErrorConfig['actions'] }) => {
	const navigate = useNavigate();

	if (type === 'login') {
		return (
			<Button nativeButton={false} render={<Link to="/login" replace />}>
				Sign in
			</Button>
		);
	}

	if (type === 'retry') {
		return (
			<>
				<Button variant="outline" nativeButton={false} render={<Link to="/" replace />}>
					Back to home
				</Button>
				<Button
					onClick={() => {
						window.location.reload();
					}}
				>
					Try again
				</Button>
			</>
		);
	}

	return (
		<>
			<Button
				variant="outline"
				onClick={() => {
					navigate(-1);
				}}
			>
				Go back
			</Button>
			<Button nativeButton={false} render={<Link to="/" replace />}>
				Back to home
			</Button>
		</>
	);
};

const ErrorDetails = ({ detail }: { detail: string }) => {
	const [open, setOpen] = useState(false);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(detail);
			toastSuccess('Stack copied');
		} catch {
			toastError('Clipboard is unavailable');
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={setOpen}
			title="Error details"
			description="The stack trace is only shown in development builds."
			className="w-[40rem] max-w-[calc(100dvw-2rem)]"
			footer={
				<>
					<Button variant="outline" icon={<Copy />} onClick={() => void copy()}>
						Copy
					</Button>
					<Button
						onClick={() => {
							setOpen(false);
						}}
					>
						Close
					</Button>
				</>
			}
			trigger={
				<Button
					variant="ghost"
					size="sm"
					icon={<Bug />}
					className="fixed right-4 bottom-4 text-muted-foreground"
				>
					Error details
				</Button>
			}
		>
			<div className="rounded-md border bg-muted/50">
				<ScrollArea height={280}>
					<pre className="p-3 font-mono text-xs break-words whitespace-pre-wrap text-muted-foreground">
						{detail}
					</pre>
				</ScrollArea>
			</div>
		</Dialog>
	);
};

export const RouteError = () => {
	const error = useRouteError();
	const key = keyOf(error);
	const config = ERROR_CONFIG[key];
	// Stacks describe authors' code, not readers' problem; only the person building it needs them.
	const detail = import.meta.env.DEV ? detailOf(error) : undefined;

	return (
		<main className="grid min-h-svh place-items-center bg-layout-background p-6">
			<div role="alert" className="flex w-full max-w-lg flex-col items-center gap-4 text-center">
				<img
					src={`/error/${key}.svg`}
					alt=""
					className="h-auto max-h-96 w-auto max-w-[min(100%,28rem)] object-contain"
				/>

				<div className="space-y-1">
					<h1 className="text-xl font-semibold text-balance">{config.title}</h1>
					<p className="text-sm text-pretty text-muted-foreground">{config.subtitle}</p>
				</div>

				<div className="flex flex-wrap items-center justify-center gap-2">
					<ErrorActions type={config.actions} />
				</div>
			</div>

			{detail !== undefined && <ErrorDetails detail={detail} />}
		</main>
	);
};

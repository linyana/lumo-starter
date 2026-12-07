import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';

function jumpToSection(id: string) {
	const section = document.getElementById(id);
	section?.focus({ preventScroll: true });
	section?.scrollIntoView({ block: 'start' });
}

export function DesignDocBody({
	sections,
	children,
}: {
	sections: readonly { id: string; label: string }[];
	children: ReactNode;
}) {
	const { pathname, search, hash } = useLocation();

	useEffect(() => {
		if (hash) jumpToSection(hash.slice(1));
	}, [pathname, hash]);

	return (
		<div className="grid items-start gap-6 @5xl:grid-cols-[minmax(0,1fr)_9rem] @5xl:gap-10">
			{sections.length > 0 && (
				<nav
					aria-label="On this page"
					className="border-b pb-4 @5xl:sticky @5xl:top-6 @5xl:col-start-2 @5xl:row-start-1 @5xl:border-s @5xl:border-b-0 @5xl:ps-4 @5xl:pb-0"
				>
					<p className="mb-2 text-xs font-medium text-muted-foreground">On this page</p>
					<ul className="flex flex-wrap gap-x-4 gap-y-2 @5xl:flex-col @5xl:gap-y-1">
						{sections.map(({ id, label }) => (
							<li key={id}>
								<Link
									className="inline-block rounded-sm py-0.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=location]:font-medium aria-[current=location]:text-foreground"
									to={{ search, hash: `#${id}` }}
									aria-current={hash === `#${id}` ? 'location' : undefined}
									preventScrollReset
									onClick={(event) => {
										if (
											hash === `#${id}` &&
											event.button === 0 &&
											!event.metaKey &&
											!event.ctrlKey &&
											!event.altKey &&
											!event.shiftKey
										) {
											event.preventDefault();
											jumpToSection(id);
										}
									}}
								>
									{label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			)}
			<div className="min-w-0 space-y-9 @5xl:col-start-1 @5xl:row-start-1">{children}</div>
		</div>
	);
}

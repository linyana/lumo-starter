import { useLocation, useNavigate } from 'react-router';
import { Input } from '@/components';
import { DesignIntro } from '../intro';
import { DesignShell } from '../shell';
import { TokenPanel } from './panel';
import { ResetOverrides } from './reset-button';

export const DesignTokensPage = () => {
	const { search } = useLocation();
	const navigate = useNavigate();
	const query = new URLSearchParams(search).get('token') ?? '';

	const setQuery = (value: string) => {
		const params = new URLSearchParams(search);
		if (value === '') params.delete('token');
		else params.set('token', value);
		void navigate({ search: params.toString() }, { replace: true, preventScrollReset: true });
	};

	return (
		<DesignShell>
			<DesignIntro
				title="Tokens"
				description="Every token is read out of styles/index.css. Click a row to change it and see the page react."
			>
				<div className="flex max-w-full flex-wrap items-center gap-2">
					<Input
						size="sm"
						className="w-52 max-w-full"
						aria-label="Filter tokens"
						placeholder="Filter tokens"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						clearable
					/>
					<ResetOverrides />
				</div>
			</DesignIntro>
			<TokenPanel query={query} />
		</DesignShell>
	);
};

import { Navigate } from 'react-router';
import { paths } from '@/paths';
import { useWorkspaceHref } from '@/providers/auth';

export const SettingsPage = () => {
	const href = useWorkspaceHref();

	return <Navigate to={href(paths.preference)} replace />;
};

import { ToastProviderRoot, ToastToaster } from './parts';
import type { ToastProviderProps } from './types';

export type { ToastPosition, ToastProviderProps } from '@/components/ui/feedback/toast/types';
export { ToastGlyph, type ToastGlyphName, type ToastGlyphProps } from './parts/icon/glyphs';

export const ToastProvider = ({ children, toaster, ...props }: ToastProviderProps) => (
	<ToastProviderRoot {...props}>
		{children}
		<ToastToaster {...toaster} />
	</ToastProviderRoot>
);

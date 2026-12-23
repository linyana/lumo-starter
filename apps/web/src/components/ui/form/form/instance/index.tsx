import type { ReactNode } from 'react';
import type { FormContextValue } from '../types';
import { FormContext } from './hooks';

export const FormProvider = ({
	value,
	children,
}: {
	value: FormContextValue;
	children: ReactNode;
}) => <FormContext.Provider value={value}>{children}</FormContext.Provider>;

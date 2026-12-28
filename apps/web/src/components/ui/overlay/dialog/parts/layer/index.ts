import { createContext, useContext } from 'react';

export const DialogLayerContext = createContext(0);

export const useDialogLayer = (): number => useContext(DialogLayerContext);

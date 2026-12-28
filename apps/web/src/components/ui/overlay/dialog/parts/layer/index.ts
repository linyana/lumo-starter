import { createContext, useContext } from 'react';

export const DIALOG_BACKDROP_Z = 40;
export const DIALOG_VIEWPORT_Z = 50;
export const DIALOG_LAYER_STEP = 20;
const OVERLAY_GAP = 5;

export const DialogLayerContext = createContext(0);

export const useDialogLayer = (): number => useContext(DialogLayerContext);

export const useDialogOverlayZ = (offset = OVERLAY_GAP): number => {
	const layer = useDialogLayer();
	return DIALOG_VIEWPORT_Z + Math.max(0, layer - 1) * DIALOG_LAYER_STEP + offset;
};

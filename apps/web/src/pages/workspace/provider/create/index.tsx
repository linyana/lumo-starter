import { Dialog } from '@/components';
import type { ProviderListResult } from '../types';

type IPropsType = {
	list: ProviderListResult;
};

export const CreateProvider = ({ list }: IPropsType) => {
  return (
    <Dialog title="H">1</Dialog>
  );
};
